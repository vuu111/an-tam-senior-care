const Senior = require('../models/Senior');
const CareShift = require('../models/CareShift');
const CareLog = require('../models/CareLog');
const FamilyRequest = require('../models/FamilyRequest');
const User = require('../models/User');
const { asyncHandler, getAccessibleSeniorIds, canAccessSenior, formatDate, addDays } = require('../utils/helpers');

// GET /api/reports/overview
exports.getOverview = asyncHandler(async (req, res) => {
  const today = formatDate(new Date());
  const weekAgo = formatDate(addDays(new Date(), -6));

  const accessibleIds = await getAccessibleSeniorIds(req.user);
  const seniorFilter = req.user.role === 'admin' ? {} : { _id: { $in: accessibleIds } };
  const shiftFilter =
    req.user.role === 'caregiver'
      ? { caregiverId: req.user._id }
      : req.user.role === 'family'
      ? { seniorId: { $in: accessibleIds } }
      : {};
  const requestFilter =
    req.user.role === 'family'
      ? { seniorId: { $in: accessibleIds } }
      : req.user.role === 'caregiver'
      ? { $or: [{ assignedCaregiverId: req.user._id }, { seniorId: { $in: accessibleIds } }] }
      : {};
  const logFilter =
    req.user.role === 'family'
      ? { seniorId: { $in: accessibleIds } }
      : req.user.role === 'caregiver'
      ? { $or: [{ caregiverId: req.user._id }, { seniorId: { $in: accessibleIds } }] }
      : {};

  const [
    totalSeniors,
    totalCaregivers,
    todayShifts,
    weekShifts,
    openRequests,
    urgentRequests,
    recentLogs,
    followUpCount,
  ] = await Promise.all([
    Senior.countDocuments(seniorFilter),
    User.countDocuments({ role: 'caregiver', isActive: true }),
    CareShift.find({ ...shiftFilter, shiftDate: today })
      .populate('seniorId', 'fullName roomOrAddress avatarColor status')
      .populate('caregiverId', 'fullName avatarColor')
      .sort({ startTime: 1 }),
    CareShift.find({ ...shiftFilter, shiftDate: { $gte: weekAgo, $lte: today } }).lean(),
    FamilyRequest.countDocuments({
      ...requestFilter,
      status: { $in: ['pending', 'acknowledged', 'in_progress'] },
    }),
    FamilyRequest.countDocuments({
      ...requestFilter,
      priority: 'urgent',
      status: { $in: ['pending', 'acknowledged', 'in_progress'] },
    }),
    CareLog.find(logFilter)
      .sort({ logDate: -1, logTime: -1, createdAt: -1 })
      .limit(5)
      .populate('seniorId', 'fullName avatarColor')
      .populate('caregiverId', 'fullName avatarColor'),
    CareLog.countDocuments({
      ...logFilter,
      needsFollowUp: true,
      logDate: { $gte: weekAgo },
    }),
  ]);

  const completedToday = todayShifts.filter((s) => s.status === 'completed').length;
  const activeWeekShifts = weekShifts.filter((s) => s.status !== 'cancelled');
  const completedWeekShifts = activeWeekShifts.filter((s) => s.status === 'completed').length;
  const completionRate7d =
    activeWeekShifts.length > 0
      ? Math.round((completedWeekShifts / activeWeekShifts.length) * 100)
      : 0;

  // Daily trend for last 7 days
  const trendMap = {};
  for (let i = 6; i >= 0; i--) {
    const key = formatDate(addDays(new Date(), -i));
    trendMap[key] = { date: key, label: key.slice(5).split('-').reverse().join('/'), total: 0, completed: 0, inProgress: 0 };
  }
  weekShifts.forEach((s) => {
    if (trendMap[s.shiftDate] && s.status !== 'cancelled') {
      trendMap[s.shiftDate].total += 1;
      if (s.status === 'completed') trendMap[s.shiftDate].completed += 1;
      if (s.status === 'in_progress' || s.status === 'confirmed') trendMap[s.shiftDate].inProgress += 1;
    }
  });

  // Mood distribution in last 7 days
  const weekLogs = await CareLog.find({ ...logFilter, logDate: { $gte: weekAgo, $lte: today } }).lean();
  const moodCounts = { happy: 0, calm: 0, tired: 0, anxious: 0, unwell: 0 };
  weekLogs.forEach((l) => {
    if (moodCounts[l.mood] !== undefined) moodCounts[l.mood] += 1;
  });

  res.json({
    success: true,
    data: {
      summary: {
        totalSeniors,
        totalCaregivers,
        todayShiftsCount: todayShifts.length,
        todayCompletedCount: completedToday,
        completionRate7d,
        openRequests,
        urgentRequests,
        followUpCount,
        totalLogs7d: weekLogs.length,
      },
      todayShifts,
      recentLogs,
      shiftTrend7d: Object.values(trendMap),
      moodDistribution: moodCounts,
    },
  });
});

// GET /api/reports/senior/:seniorId?days=14&from=&to=
exports.getSeniorReport = asyncHandler(async (req, res) => {
  const { seniorId } = req.params;
  const allowed = await canAccessSenior(req.user, seniorId);
  if (!allowed) {
    return res.status(403).json({
      success: false,
      message: 'Bạn không có quyền xem báo cáo của người cao tuổi này',
    });
  }

  const senior = await Senior.findById(seniorId)
    .populate('primaryCaregiverId', 'fullName phone email specialization avatarColor')
    .populate('familyIds', 'fullName phone email');
  if (!senior) {
    return res.status(404).json({ success: false, message: 'Không tìm thấy người cao tuổi' });
  }

  const days = Math.min(Math.max(Number(req.query.days) || 14, 1), 90);
  const to = req.query.to || formatDate(new Date());
  const from = req.query.from || formatDate(addDays(new Date(), -(days - 1)));

  const [shifts, logs, requests] = await Promise.all([
    CareShift.find({ seniorId, shiftDate: { $gte: from, $lte: to } })
      .populate('caregiverId', 'fullName avatarColor')
      .sort({ shiftDate: -1, startTime: -1 }),
    CareLog.find({ seniorId, logDate: { $gte: from, $lte: to } })
      .populate('caregiverId', 'fullName avatarColor')
      .sort({ logDate: 1, logTime: 1 }),
    FamilyRequest.find({ seniorId })
      .populate('familyId', 'fullName')
      .populate('assignedCaregiverId', 'fullName')
      .sort({ createdAt: -1 }),
  ]);

  // Shift & task stats
  const validShifts = shifts.filter((s) => s.status !== 'cancelled');
  const completedShifts = validShifts.filter((s) => s.status === 'completed').length;
  let totalTasks = 0;
  let completedTasks = 0;
  validShifts.forEach((s) => {
    totalTasks += s.tasks.length;
    completedTasks += s.tasks.filter((t) => t.completed).length;
  });

  // Vitals averages & trend
  const avg = (arr) => (arr.length ? Number((arr.reduce((a, b) => a + b, 0) / arr.length).toFixed(1)) : null);
  const sysVals = [];
  const diaVals = [];
  const hrVals = [];
  const tempVals = [];
  const sugarVals = [];
  const sleepVals = [];
  const waterVals = [];
  const moodCounts = { happy: 0, calm: 0, tired: 0, anxious: 0, unwell: 0 };

  const vitalsTrend = logs.map((l) => {
    if (l.vitals?.bloodPressureSys) sysVals.push(l.vitals.bloodPressureSys);
    if (l.vitals?.bloodPressureDia) diaVals.push(l.vitals.bloodPressureDia);
    if (l.vitals?.heartRate) hrVals.push(l.vitals.heartRate);
    if (l.vitals?.temperature) tempVals.push(l.vitals.temperature);
    if (l.vitals?.bloodSugar) sugarVals.push(l.vitals.bloodSugar);
    if (l.sleepHours !== null && l.sleepHours !== undefined) sleepVals.push(l.sleepHours);
    if (l.meals?.waterMl) waterVals.push(l.meals.waterMl);
    if (moodCounts[l.mood] !== undefined) moodCounts[l.mood] += 1;

    return {
      date: l.logDate,
      label: l.logDate.slice(5).split('-').reverse().join('/'),
      time: l.logTime,
      sys: l.vitals?.bloodPressureSys || null,
      dia: l.vitals?.bloodPressureDia || null,
      heartRate: l.vitals?.heartRate || null,
      temperature: l.vitals?.temperature || null,
      bloodSugar: l.vitals?.bloodSugar || null,
      spo2: l.vitals?.spo2 || null,
      sleepHours: l.sleepHours,
      waterMl: l.meals?.waterMl || 0,
    };
  });

  const medTakenCount = logs.filter((l) => l.medicationTaken).length;
  const followUpLogs = logs.filter((l) => l.needsFollowUp);

  res.json({
    success: true,
    data: {
      senior,
      range: { from, to, days },
      stats: {
        totalShifts: validShifts.length,
        completedShifts,
        shiftCompletionRate: validShifts.length ? Math.round((completedShifts / validShifts.length) * 100) : 0,
        totalTasks,
        completedTasks,
        taskCompletionRate: totalTasks ? Math.round((completedTasks / totalTasks) * 100) : 0,
        totalLogs: logs.length,
        medicationAdherenceRate: logs.length ? Math.round((medTakenCount / logs.length) * 100) : 100,
        followUpAlerts: followUpLogs.length,
        avgBloodPressureSys: avg(sysVals),
        avgBloodPressureDia: avg(diaVals),
        avgHeartRate: avg(hrVals),
        avgTemperature: avg(tempVals),
        avgBloodSugar: avg(sugarVals),
        avgSleepHours: avg(sleepVals),
        avgWaterMl: avg(waterVals),
        requestsTotal: requests.length,
        requestsCompleted: requests.filter((r) => r.status === 'completed').length,
        requestsOpen: requests.filter((r) => ['pending', 'acknowledged', 'in_progress'].includes(r.status)).length,
      },
      vitalsTrend,
      moodDistribution: moodCounts,
      recentLogs: [...logs].reverse().slice(0, 12),
      recentShifts: shifts.slice(0, 10),
      requests: requests.slice(0, 10),
    },
  });
});

// GET /api/reports/caregivers (admin only)
exports.getCaregiverReport = asyncHandler(async (req, res) => {
  const caregivers = await User.find({ role: 'caregiver', isActive: true }).lean();
  const report = await Promise.all(
    caregivers.map(async (cg) => {
      const [shifts, logsCount, requests] = await Promise.all([
        CareShift.find({ caregiverId: cg._id, status: { $ne: 'cancelled' } }).lean(),
        CareLog.countDocuments({ caregiverId: cg._id }),
        FamilyRequest.find({ assignedCaregiverId: cg._id }).lean(),
      ]);

      const completedShifts = shifts.filter((s) => s.status === 'completed').length;
      const confirmedShifts = shifts.filter((s) => s.caregiverConfirmedAt).length;
      let totalTasks = 0;
      let completedTasks = 0;
      shifts.forEach((s) => {
        totalTasks += s.tasks.length;
        completedTasks += s.tasks.filter((t) => t.completed).length;
      });

      return {
        caregiver: {
          _id: cg._id,
          fullName: cg.fullName,
          email: cg.email,
          phone: cg.phone,
          specialization: cg.specialization,
          avatarColor: cg.avatarColor,
        },
        totalShifts: shifts.length,
        completedShifts,
        confirmedShifts,
        shiftCompletionRate: shifts.length ? Math.round((completedShifts / shifts.length) * 100) : 0,
        totalTasks,
        completedTasks,
        taskCompletionRate: totalTasks ? Math.round((completedTasks / totalTasks) * 100) : 0,
        logsCount,
        requestsAssigned: requests.length,
        requestsCompleted: requests.filter((r) => r.status === 'completed').length,
      };
    })
  );

  res.json({ success: true, data: report });
});
