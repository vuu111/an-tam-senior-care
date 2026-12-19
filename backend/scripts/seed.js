require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/User');
const Senior = require('../models/Senior');
const CareShift = require('../models/CareShift');
const FamilyRequest = require('../models/FamilyRequest');
const CareLog = require('../models/CareLog');
const { formatDate, addDays } = require('../utils/helpers');

const runSeed = async () => {
  await connectDB();

  console.log('[Seed] Clearing existing collections...');
  await Promise.all([
    User.deleteMany({}),
    Senior.deleteMany({}),
    CareShift.deleteMany({}),
    FamilyRequest.deleteMany({}),
    CareLog.deleteMany({}),
  ]);

  console.log('[Seed] Creating users...');
  const [admin, cgMai, cgTuan, famHa, famHuy] = await User.create([
    {
      fullName: 'Vũ Quang Huy',
      email: 'admin@antam.vn',
      password: 'Password@123',
      phone: '0901234567',
      role: 'admin',
      specialization: 'Quản lý điều phối',
      address: 'Quận Cầu Giấy, Hà Nội',
      avatarColor: '#115E59',
    },
    {
      fullName: 'Phạm Thị Mai',
      email: 'mai.care@antam.vn',
      password: 'Password@123',
      phone: '0912345678',
      role: 'caregiver',
      specialization: 'Điều dưỡng lão khoa & phục hồi chức năng',
      address: 'Quận Đống Đa, Hà Nội',
      avatarColor: '#0F766E',
    },
    {
      fullName: 'Nguyễn Minh Tuấn',
      email: 'tuan.care@antam.vn',
      password: 'Password@123',
      phone: '0923456789',
      role: 'caregiver',
      specialization: 'Chăm sóc sinh hoạt & dinh dưỡng',
      address: 'Quận Ba Đình, Hà Nội',
      avatarColor: '#0D9488',
    },
    {
      fullName: 'Nguyễn Thu Hà',
      email: 'ha.family@antam.vn',
      password: 'Password@123',
      phone: '0934567890',
      role: 'family',
      address: 'Quận Thanh Xuân, Hà Nội',
      avatarColor: '#2563EB',
    },
    {
      fullName: 'Trần Đức Huy',
      email: 'huy.family@antam.vn',
      password: 'Password@123',
      phone: '0945678901',
      role: 'family',
      address: 'Quận Hai Bà Trưng, Hà Nội',
      avatarColor: '#4F46E5',
    },
  ]);

  console.log('[Seed] Creating seniors...');
  const [seniorAn, seniorLan, seniorMinh] = await Senior.create([
    {
      fullName: 'Cụ Nguyễn Văn An',
      birthDate: new Date('1946-04-12'),
      gender: 'male',
      roomOrAddress: 'Phòng 201 – Tầng 2 (Nhà riêng: 42 Nguyễn Trãi)',
      bloodType: 'O+',
      medicalConditions: ['Tăng huyết áp', 'Thoái hóa khớp gối'],
      allergies: ['Penicillin'],
      medications: [
        { name: 'Amlodipine 5mg', dosage: '1 viên', timeOfDay: 'Sáng sau ăn', note: 'Theo dõi huyết áp trước khi uống' },
        { name: 'Glucosamine 1500mg', dosage: '1 viên', timeOfDay: 'Trưa', note: 'Hỗ trợ khớp gối' },
      ],
      mobilityLevel: 'assisted',
      emergencyContact: { name: 'Nguyễn Thu Hà', phone: '0934567890', relation: 'Con gái' },
      notes: 'Cụ thích nghe cải lương buổi chiều và uống trà hoa cúc ấm.',
      status: 'stable',
      avatarColor: '#0F766E',
      primaryCaregiverId: cgMai._id,
      familyIds: [famHa._id],
    },
    {
      fullName: 'Cụ Trần Thị Lan',
      birthDate: new Date('1949-09-25'),
      gender: 'female',
      roomOrAddress: 'Phòng 104 – Tầng 1',
      bloodType: 'A+',
      medicalConditions: ['Tiểu đường tuýp 2', 'Mất ngủ nhẹ'],
      allergies: ['Hải sản vỏ cứng'],
      medications: [
        { name: 'Metformin 500mg', dosage: '1 viên', timeOfDay: 'Sáng & Tối', note: 'Uống ngay sau bữa ăn' },
        { name: 'Vitamin B12', dosage: '1 viên', timeOfDay: 'Sáng', note: 'Bổ sung thần kinh' },
      ],
      mobilityLevel: 'independent',
      emergencyContact: { name: 'Trần Đức Huy', phone: '0945678901', relation: 'Con trai' },
      notes: 'Hạn chế đồ ngọt và tinh bột trắng. Khuyến khích đi bộ nhẹ 15 phút buổi sáng.',
      status: 'monitoring',
      avatarColor: '#D97706',
      primaryCaregiverId: cgTuan._id,
      familyIds: [famHuy._id],
    },
    {
      fullName: 'Cụ Lê Hoàng Minh',
      birthDate: new Date('1942-11-08'),
      gender: 'male',
      roomOrAddress: 'Phòng 305 – Tầng 3',
      bloodType: 'B+',
      medicalConditions: ['Sau tai biến nhẹ', 'Rối loạn tiền đình'],
      allergies: [],
      medications: [
        { name: 'Aspirin 81mg', dosage: '1 viên', timeOfDay: 'Sáng', note: 'Uống sau ăn no' },
        { name: 'Atorvastatin 20mg', dosage: '1 viên', timeOfDay: 'Tối trước ngủ', note: 'Ổn định mỡ máu' },
      ],
      mobilityLevel: 'wheelchair',
      emergencyContact: { name: 'Trần Đức Huy', phone: '0945678901', relation: 'Cháu ruột' },
      notes: 'Cần hỗ trợ tập vật lý trị liệu tay phải mỗi sáng và xoay trở tư thế đúng giờ.',
      status: 'attention',
      avatarColor: '#2563EB',
      primaryCaregiverId: cgMai._id,
      familyIds: [famHuy._id],
    },
  ]);

  console.log('[Seed] Creating 14 days of care shifts and care logs...');
  const today = new Date();
  const moods = ['happy', 'calm', 'calm', 'happy', 'tired', 'calm', 'anxious'];

  const shiftsToInsert = [];
  const logsToInsert = [];

  for (let offset = -10; offset <= 2; offset++) {
    const dt = addDays(today, offset);
    const dateStr = formatDate(dt);
    const isPast = offset < 0;
    const isToday = offset === 0;

    // Senior An - Morning shift (Mai)
    const anStatus = isPast ? 'completed' : isToday ? 'in_progress' : 'scheduled';
    shiftsToInsert.push({
      seniorId: seniorAn._id,
      caregiverId: cgMai._id,
      title: 'Ca sáng – Sinh hoạt & Đo huyết áp',
      shiftDate: dateStr,
      shiftType: 'morning',
      startTime: '07:00',
      endTime: '11:30',
      status: anStatus,
      caregiverConfirmedAt: isPast || isToday ? dt : null,
      startedAt: isPast || isToday ? dt : null,
      completedAt: isPast ? dt : null,
      handoverNote: isPast ? 'Cụ ăn hết bát phở gà, huyết áp ổn định.' : '',
      createdBy: admin._id,
      tasks: [
        { title: 'Vệ sinh cá nhân & thay đồ buổi sáng', category: 'hygiene', completed: isPast || isToday, completedAt: isPast || isToday ? dt : null },
        { title: 'Chuẩn bị bữa sáng ít muối', category: 'meal', completed: isPast || isToday, completedAt: isPast || isToday ? dt : null },
        { title: 'Đo huyết áp, nhịp tim, nhiệt độ', category: 'vitals', completed: isPast, completedAt: isPast ? dt : null },
        { title: 'Cho uống thuốc Amlodipine 5mg sau ăn', category: 'medication', completed: isPast, completedAt: isPast ? dt : null },
        { title: 'Hỗ trợ vận động nhẹ khớp gối 15 phút', category: 'exercise', completed: isPast, completedAt: isPast ? dt : null },
      ],
    });

    // Senior Lan - Afternoon shift (Tuan)
    const lanStatus = isPast ? 'completed' : isToday ? 'confirmed' : 'scheduled';
    shiftsToInsert.push({
      seniorId: seniorLan._id,
      caregiverId: cgTuan._id,
      title: 'Ca chiều – Dinh dưỡng & Kiểm tra đường huyết',
      shiftDate: dateStr,
      shiftType: 'afternoon',
      startTime: '13:30',
      endTime: '17:30',
      status: lanStatus,
      caregiverConfirmedAt: isPast || isToday ? dt : null,
      startedAt: isPast ? dt : null,
      completedAt: isPast ? dt : null,
      handoverNote: isPast ? 'Đường huyết sau ăn ổn, đã nhắc uống đủ nước.' : '',
      createdBy: admin._id,
      tasks: [
        { title: 'Kiểm tra đường huyết mao mạch buổi chiều', category: 'vitals', completed: isPast, completedAt: isPast ? dt : null },
        { title: 'Chuẩn bị bữa xế ít đường (sữa hạt / táo)', category: 'meal', completed: isPast, completedAt: isPast ? dt : null },
        { title: 'Đi bộ thư giãn trong khuôn viên', category: 'exercise', completed: isPast, completedAt: isPast ? dt : null },
        { title: 'Trò chuyện & nhắc uống đủ 500ml nước', category: 'companion', completed: isPast, completedAt: isPast ? dt : null },
      ],
    });

    // Senior Minh - Evening shift (Mai on odd days, Tuan on even days)
    if (offset % 2 === 0 || isToday) {
      const minhCg = offset % 2 === 0 ? cgMai : cgTuan;
      const minhStatus = isPast ? 'completed' : isToday ? 'scheduled' : 'scheduled';
      shiftsToInsert.push({
        seniorId: seniorMinh._id,
        caregiverId: minhCg._id,
        title: 'Ca tối – Vật lý trị liệu nhẹ & Thuốc tối',
        shiftDate: dateStr,
        shiftType: 'evening',
        startTime: '18:00',
        endTime: '21:30',
        status: minhStatus,
        caregiverConfirmedAt: isPast ? dt : null,
        startedAt: isPast ? dt : null,
        completedAt: isPast ? dt : null,
        handoverNote: isPast ? 'Cụ hợp tác tốt bài tập tay phải, ngủ sớm.' : '',
        createdBy: admin._id,
        tasks: [
          { title: 'Hỗ trợ bữa tối mềm dễ nuốt', category: 'meal', completed: isPast, completedAt: isPast ? dt : null },
          { title: 'Cho uống thuốc Atorvastatin 20mg', category: 'medication', completed: isPast, completedAt: isPast ? dt : null },
          { title: 'Xoa bóp vai gáy & tập cầm nắm tay phải', category: 'exercise', completed: isPast, completedAt: isPast ? dt : null },
          { title: 'Kiểm tra SpO2 và hỗ trợ vệ sinh trước ngủ', category: 'vitals', completed: isPast, completedAt: isPast ? dt : null },
        ],
      });
    }

    // Create care logs for past days & today morning
    if (offset <= 0) {
      const idx = Math.abs(offset);
      logsToInsert.push({
        seniorId: seniorAn._id,
        caregiverId: cgMai._id,
        logDate: dateStr,
        logTime: '10:30',
        vitals: {
          bloodPressureSys: 122 + ((idx * 3) % 14),
          bloodPressureDia: 76 + ((idx * 2) % 9),
          heartRate: 70 + ((idx * 5) % 11),
          temperature: Number((36.4 + (idx % 4) * 0.1).toFixed(1)),
          bloodSugar: Number((5.3 + (idx % 5) * 0.15).toFixed(1)),
          spo2: 97 + (idx % 2),
        },
        mood: moods[idx % moods.length],
        meals: {
          breakfast: 'Cháo thịt bằm ít muối, trà hoa cúc ấm',
          lunch: offset === 0 ? '' : 'Cơm mềm, cá hồi áp chảo, canh bí xanh',
          dinner: offset === 0 ? '' : 'Súp rau củ và 1 hũ sữa chua ít đường',
          waterMl: offset === 0 ? 750 : 1450 + (idx % 4) * 100,
        },
        sleepHours: Number((6.5 + (idx % 3) * 0.5).toFixed(1)),
        medicationTaken: true,
        medicationNote: 'Uống đầy đủ thuốc đúng giờ sau ăn sáng.',
        activities: 'Nghe cải lương, tập co duỗi khớp gối nhẹ trên ghế.',
        summary:
          offset === 0
            ? 'Sáng nay cụ tỉnh táo, tinh thần vui vẻ. Huyết áp ổn định, ăn hết 90% phần cháo.'
            : 'Tình trạng ổn định trong ngày, ăn ngủ đều, phối hợp tốt khi vận động nhẹ.',
        concerns: idx === 2 ? 'Chiều tối cụ than hơi mỏi gối phải khi thay đổi thời tiết.' : '',
        needsFollowUp: idx === 2,
        acknowledgedByFamily: offset < -1,
        familyReactionNote: offset === -2 ? 'Cảm ơn cô Mai đã theo dõi gối cho bố.' : '',
        acknowledgedAt: offset < -1 ? dt : null,
      });

      if (offset <= -1) {
        logsToInsert.push({
          seniorId: seniorLan._id,
          caregiverId: cgTuan._id,
          logDate: dateStr,
          logTime: '16:45',
          vitals: {
            bloodPressureSys: 118 + ((idx * 2) % 12),
            bloodPressureDia: 74 + (idx % 8),
            heartRate: 74 + ((idx * 3) % 10),
            temperature: 36.5,
            bloodSugar: Number((6.1 + (idx % 4) * 0.4).toFixed(1)),
            spo2: 98,
          },
          mood: idx === 3 ? 'tired' : moods[(idx + 1) % moods.length],
          meals: {
            breakfast: 'Bánh mì nguyên cám, trứng luộc, sữa đậu nành không đường',
            lunch: 'Gạo lứt, ức gà xé, rau luộc',
            dinner: 'Canh cua rau đay, cá kho nhạt',
            waterMl: 1300 + (idx % 5) * 120,
          },
          sleepHours: Number((5.8 + (idx % 4) * 0.4).toFixed(1)),
          medicationTaken: idx !== 4,
          medicationNote: idx === 4 ? 'Uống trễ 30 phút do cụ ngủ trưa dậy muộn.' : 'Đủ liều Metformin sáng & tối.',
          activities: 'Đi bộ 15 phút quanh sân, tưới chậu cây ban công.',
          summary:
            idx === 3
              ? 'Cụ hơi mệt nhẹ do đêm qua ngủ chưa sâu. Đường huyết tăng nhẹ sau bữa xế, cần theo dõi thêm.'
              : 'Cụ sinh hoạt điều độ, vui vẻ trò chuyện với nhân viên và gia đình qua video call.',
          concerns: idx === 3 ? 'Đường huyết lúc 15h đo được 7.3 mmol/L, cần gia đình lưu ý khẩu phần trái cây.' : '',
          needsFollowUp: idx === 3,
          acknowledgedByFamily: offset < -2,
          acknowledgedAt: offset < -2 ? dt : null,
        });
      }

      if (offset % 2 === 0 && offset <= -2) {
        logsToInsert.push({
          seniorId: seniorMinh._id,
          caregiverId: cgMai._id,
          logDate: dateStr,
          logTime: '20:45',
          vitals: {
            bloodPressureSys: 128 + ((idx * 2) % 15),
            bloodPressureDia: 80 + (idx % 8),
            heartRate: 76 + ((idx * 2) % 9),
            temperature: 36.6,
            bloodSugar: Number((5.6 + (idx % 3) * 0.2).toFixed(1)),
            spo2: 95 + (idx % 3),
          },
          mood: idx === 4 ? 'anxious' : 'calm',
          meals: {
            breakfast: 'Súp gà yến mạch xay mềm',
            lunch: 'Cháo cá lóc đậu xanh',
            dinner: 'Mì mềm nấu thịt bằm, nước ép cam pha loãng',
            waterMl: 1200,
          },
          sleepHours: 6.5,
          medicationTaken: true,
          medicationNote: 'Uống Aspirin sáng và Atorvastatin tối đúng chỉ định.',
          activities: 'Tập nắm bóp bóng mềm tay phải 20 phút.',
          summary: 'Cụ tập vật lý trị liệu kiên trì, cử động ngón tay phải có tiến triển nhẹ.',
          concerns: idx === 4 ? 'Huyết áp tối hơi cao (140/87), đã cho cụ nghỉ ngơi và đo lại sau 30 phút.' : '',
          needsFollowUp: idx === 4,
          acknowledgedByFamily: offset < -3,
          acknowledgedAt: offset < -3 ? dt : null,
        });
      }
    }
  }

  const createdShifts = await CareShift.insertMany(shiftsToInsert);
  // Link first shift of today to today's log for realism
  if (createdShifts.length > 0 && logsToInsert.length > 0) {
    const todayAnShift = createdShifts.find(
      (s) => String(s.seniorId) === String(seniorAn._id) && s.shiftDate === formatDate(today)
    );
    const todayAnLog = logsToInsert.find(
      (l) => String(l.seniorId) === String(seniorAn._id) && l.logDate === formatDate(today)
    );
    if (todayAnShift && todayAnLog) {
      todayAnLog.shiftId = todayAnShift._id;
    }
  }
  await CareLog.insertMany(logsToInsert);

  console.log('[Seed] Creating family requests...');
  await FamilyRequest.create([
    {
      seniorId: seniorAn._id,
      familyId: famHa._id,
      assignedCaregiverId: cgMai._id,
      title: 'Bổ sung cháo hạt sen vào bữa sáng thứ Sáu',
      description: 'Bố em thích ăn cháo hạt sen ít đường, nhờ cô Mai chuẩn bị giúp để bố ngủ ngon hơn.',
      category: 'diet',
      priority: 'medium',
      desiredDate: formatDate(addDays(today, 1)),
      status: 'pending',
    },
    {
      seniorId: seniorAn._id,
      familyId: famHa._id,
      assignedCaregiverId: cgMai._id,
      title: 'Gửi video gọi điện với gia đình lúc 16h',
      description: 'Cuối tuần này gia đình em có việc xa, nhờ điều dưỡng hỗ trợ bố gọi video lúc 16h nhé.',
      category: 'activity',
      priority: 'low',
      desiredDate: formatDate(today),
      status: 'acknowledged',
      responseNote: 'Dạ em đã ghi nhận, 16h chiều nay em sẽ hỗ trợ cụ gọi video với chị ạ.',
      respondedBy: cgMai._id,
      respondedAt: today,
    },
    {
      seniorId: seniorLan._id,
      familyId: famHuy._id,
      assignedCaregiverId: cgTuan._id,
      title: 'Theo dõi đường huyết kỹ hơn trong 3 ngày tới',
      description: 'Bác sĩ có dặn nếu chỉ số đường huyết sau ăn vượt 7.2 mmol/L thì ghi chú lại để tái khám sớm.',
      category: 'medical',
      priority: 'urgent',
      desiredDate: formatDate(today),
      status: 'in_progress',
      responseNote: 'Em đã kiểm tra sáng nay là 6.4 mmol/L và sẽ đo bổ sung thêm sau bữa trưa.',
      respondedBy: cgTuan._id,
      respondedAt: today,
    },
    {
      seniorId: seniorMinh._id,
      familyId: famHuy._id,
      assignedCaregiverId: cgMai._id,
      title: 'Tăng cường xoa bóp tay phải sau bữa tối',
      description: 'Gia đình muốn cụ tập thêm bài co duỗi nhẹ khoảng 10 phút với bóng cao su mới gửi ở đầu giường.',
      category: 'activity',
      priority: 'high',
      desiredDate: formatDate(addDays(today, -1)),
      status: 'completed',
      responseNote: 'Đã thực hiện cùng cụ tối qua, cụ phối hợp tốt và thấy thoải mái hơn.',
      respondedBy: cgMai._id,
      respondedAt: addDays(today, -1),
    },
    {
      seniorId: seniorLan._id,
      familyId: famHuy._id,
      assignedCaregiverId: cgTuan._id,
      title: 'Thay bộ ga giường màu xanh nhạt',
      description: 'Mẹ em thích ga cotton màu xanh nhạt cho dễ chịu khi ngủ trưa.',
      category: 'hygiene',
      priority: 'low',
      desiredDate: formatDate(addDays(today, -3)),
      status: 'completed',
      responseNote: 'Đã thay và phơi sạch sẽ rồi ạ.',
      respondedBy: cgTuan._id,
      respondedAt: addDays(today, -3),
    },
  ]);

  console.log('[Seed] Done! Demo accounts:');
  console.log('  - Admin:     admin@antam.vn / Password@123');
  console.log('  - Caregiver: mai.care@antam.vn / Password@123');
  console.log('  - Caregiver: tuan.care@antam.vn / Password@123');
  console.log('  - Family:    ha.family@antam.vn / Password@123');
  console.log('  - Family:    huy.family@antam.vn / Password@123');

  await mongoose.connection.close();
  process.exit(0);
};

runSeed().catch((err) => {
  console.error('[Seed] Failed:', err);
  process.exit(1);
});
