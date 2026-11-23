export interface DemoStep {
  speaker: 'caller' | 'parent';
  text: string;
  delayMs: number;
}

export interface DemoScenario {
  id: string;
  title: string;
  badge: string;
  description: string;
  callerLabel: string;
  amountVnd: number;
  targetAccount: string;
  recipientName: string;
  steps: DemoStep[];
}

export const DEMO_SCENARIOS: DemoScenario[] = [
  {
    id: 'police',
    title: 'Giả công an gọi điện',
    badge: '50.000.000₫',
    description: 'Dọa dính vào vụ rửa tiền, dặn giữ bí mật, rồi đòi chuyển tiền để “xác minh”.',
    callerLabel: '+84 912 xxx 889 · tự xưng công an',
    amountVnd: 50_000_000,
    targetAccount: '190388xxxx · MB Bank (tài khoản lạ)',
    recipientName: 'Nguyễn Văn X (Tài khoản tạm giữ giả)',
    steps: [
      {
        speaker: 'caller',
        text: 'Chào cô Lan, tôi là Trung úy Hùng ở Phòng Cảnh sát Hình sự. CCCD của cô vừa dính vào đường dây rửa tiền 2 tỷ đồng.',
        delayMs: 500,
      },
      {
        speaker: 'parent',
        text: 'Trời ơi chú ơi, tôi ở nhà trông cháu chứ có làm gì phạm pháp đâu...',
        delayMs: 2600,
      },
      {
        speaker: 'caller',
        text: 'Đây là vụ án mật cấp quốc gia! Cô tuyệt đối không được kể cho con cái hay bất kỳ ai, nếu lộ thông tin sẽ bị khởi tố ngay trong 30 phút!',
        delayMs: 5200,
      },
      {
        speaker: 'caller',
        text: 'Để chứng minh trong sạch, cô mở MoMo chuyển tiền xác minh 50 triệu vào tài khoản tạm giữ ngay trong 15 phút, xong sẽ hoàn trả.',
        delayMs: 8200,
      },
    ],
  },
  {
    id: 'shipper',
    title: 'Giả shipper xin mã OTP',
    badge: 'Link lạ + OTP',
    description: 'Báo bấm nhầm gói hội viên bị trừ 3,5 triệu mỗi tháng, rồi dụ bấm link và đọc mã OTP.',
    callerLabel: 'Gọi qua Zalo · “Shipper Giao Hàng Nhanh”',
    amountVnd: 15_000_000,
    targetAccount: 'Link lạ: giao-hang-nhanh-vn.top',
    recipientName: 'Chiếm quyền ví MoMo qua OTP',
    steps: [
      {
        speaker: 'caller',
        text: 'Alo cô ơi có đơn hàng 15 nghìn, con để trước cổng rồi cô chuyển khoản giúp con nha.',
        delayMs: 500,
      },
      {
        speaker: 'caller',
        text: 'Chết rồi cô ơi! Cô bấm nhầm gói hội viên giao hàng rồi, hệ thống sắp tự động trừ 3.500.000đ mỗi tháng!',
        delayMs: 3000,
      },
      {
        speaker: 'caller',
        text: 'Cô bấm nhanh vào link con gửi qua Zalo rồi đọc 6 số OTP gửi về máy trong 60 giây để hủy ngay nha cô!',
        delayMs: 6000,
      },
    ],
  },
  {
    id: 'deepfake',
    title: 'Giả giọng con bị tai nạn',
    badge: '20.000.000₫',
    description: 'Giả giọng con đang cấp cứu, dặn đừng gọi lại, đòi chuyển tiền gấp cho “bạn con”.',
    callerLabel: 'Gọi video mờ vài giây · giọng giống con trai',
    amountVnd: 20_000_000,
    targetAccount: '089211xxxx · Techcombank (tài khoản lạ)',
    recipientName: 'Trần Văn Y (Bạn mượn STK)',
    steps: [
      {
        speaker: 'caller',
        text: 'Mẹ ơi cứu con! Con bị tai nạn phải vào viện cấp cứu, điện thoại sắp sập nguồn rồi...',
        delayMs: 500,
      },
      {
        speaker: 'parent',
        text: 'Trời ơi con ở bệnh viện nào vậy?! Sao tiếng con nghe lạ quá?',
        delayMs: 2800,
      },
      {
        speaker: 'caller',
        text: 'Mẹ đừng gọi lại, bác sĩ đang đẩy vào phòng mổ! Mẹ chuyển tiền gấp 20 triệu vào STK bạn con tên Trần Văn Y ngay bây giờ đi mẹ!',
        delayMs: 5600,
      },
    ],
  },
];
