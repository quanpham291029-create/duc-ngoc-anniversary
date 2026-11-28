export interface CouplePhoto {
  src: string;
  caption: string;
}

export interface NotebookPage {
  tabTitle: string;
  heading: string;
  paragraphs: string[];
  photoIndex?: number;
  signature?: string;
}

export const COUPLE_DATA = {
  boyName: 'Đức',
  girlName: 'Ngọc',
  coupleTitle: 'Đức & Ngọc',
  startDateIso: '2025-12-01T00:00:00+07:00',
  startDateDisplay: '1/12/2025',
  anniversaryDisplay: '1/12/2026',

  photos: [
    { src: '/photos/couple-1.jpg', caption: 'Khoảnh khắc đầu tiên — mãi bên nhau nhé ♥' },
    { src: '/photos/couple-2.jpg', caption: 'Chỉ cần nhìn Ngọc cười là Đức thấy mọi chuyện đều ổn' },
    { src: '/photos/couple-3.jpg', caption: 'Bắt đầu từ lớp 10, lớn dần ở công viên Cầu Giấy' },
    { src: '/photos/couple-4.jpg', caption: 'Ngọc xinh gái, dễ thương, cute nhất của Đức' },
    { src: '/photos/couple-5.jpg', caption: 'Bên cạnh Ngọc, ngày nào cũng đáng để mong chờ' },
    { src: '/photos/couple-6.jpg', caption: 'Từng ngày trôi qua đều là kỷ niệm đẹp' },
    { src: '/photos/couple-7.jpg', caption: '30 tháng 10 — Đi đâu cũng được, miễn là có nhau ♥' },
  ] as CouplePhoto[],

  flyingMessages: [
    'Đức & Ngọc • 1/12/2025 ♥',
    'Yêu Ngọc rất là nhiều, Ngọc của Đức',
    'Bắt đầu từ lớp 10, công viên Cầu Giấy',
    'Xinh gái, dễ thương, cute ♥',
    'Tâm lý và thấu hiểu',
    'Luôn đồng hành cùng Đức',
    'Những cuộc call đêm không muốn tắt máy',
    'Những lần tâm sự đủ thứ chuyện trên đời',
    'Những lời chúc ngủ ngon mỗi tối ♥',
    'Hai người, một câu chuyện viết tiếp mỗi ngày',
    'Bên cạnh Ngọc, ngày nào cũng đáng mong chờ',
  ],

  cosmosWords: [
    'Gửi Ngọc 💕',
    'Người Anh Yêu Nhất ♥',
    'Mãi Bên Em ♥',
  ],

  heartMorphWords: ['Ngọc', 'Mãi bên nhau nhé'],

  bouquetTitle: 'Tặng em bó hoa không bao giờ tàn',
  bouquetSubtitle: '9 bông hồng • Kỷ niệm 1 năm bên nhau',
  bouquetPoem:
    'Hoa thật rồi sẽ héo, nhưng bó hoa này sẽ nở mãi — như tình cảm chân thành Đức dành cho Ngọc mỗi ngày.',

  // Memory Notebook Pages preserving ALL sections from https://ducvangoc.vercel.app/
  notebookPages: [
    {
      tabTitle: 'Trang 1 • Hành trình',
      heading: 'Hành trình của chúng mình',
      paragraphs: [
        '• Lần đầu gặp nhau (Lớp 10): Đức ấn tượng với Ngọc ngay từ đầu, vì ở Ngọc có rất nhiều điều tốt đẹp. Chỉ là một bạn cùng lớp thôi, vậy mà Đức cứ để ý từng điều nhỏ Ngọc làm, và với Đức, Ngọc luôn dành một sự quan tâm rất riêng.',
        '• Lần đầu hẹn hò (Công viên Cầu Giấy): Một buổi tối vui vẻ và giản dị mà Đức nhớ mãi. Hai đứa cùng đi dạo, ngại ngùng nhưng thật vui, chẳng cần gì nhiều ngoài việc được ở cạnh nhau.',
        '• Lời yêu đầu tiên (1/12/2025): Một lời tỏ tình vụng về nhưng rất đáng yêu, và từ đó chúng mình chính thức bên nhau.',
        '• Phía trước: Những chuyến đi, những bữa cơm nhà, những ngày thật bình yên — bên cạnh Ngọc, ngày nào cũng đáng để mong chờ.',
      ],
      photoIndex: 2,
    },
    {
      tabTitle: 'Trang 2 • Tâm tư',
      heading: 'Vì sao là Đức, vì sao là Ngọc',
      paragraphs: [
        '• Xinh gái, dễ thương, cute: Chỉ cần Ngọc cười là Đức thấy mọi chuyện đều ổn. Đức hay nhìn Ngọc rồi tự mỉm cười mà không biết vì sao.',
        '• Tâm lý và thấu hiểu: Ngọc luôn hiểu Đức đang nghĩ gì, và biết nói đúng lúc Đức cần nhất. Được thấu hiểu như vậy là một điều rất may mắn.',
        '• Luôn đồng hành cùng Đức: Dù vui hay buồn, Ngọc vẫn luôn ở bên cạnh Đức, và đó là điều Đức trân trọng nhất.',
        '• Những điều nhỏ bé: Những cuộc call đêm hợp nhau đến mức không muốn tắt máy, những lần im lặng vì cãi vã rồi lại cười nói như chưa có chuyện gì, những lần tâm sự đủ thứ chuyện trên đời và những lời chúc ngủ ngon ♥',
      ],
      photoIndex: 3,
    },
    {
      tabTitle: 'Trang 3 • Đôi lời',
      heading: 'Gửi người thương!',
      paragraphs: [
        'Cảm ơn Ngọc vì đã luôn đồng hành và tin tưởng Đức.',
        'Cảm ơn vì sự thấu hiểu, sự chia sẻ và sự yêu thương Ngọc dành cho Đức. Ngọc luôn là người mà Đức muốn kể hết mọi chuyện, và là nơi Đức được nằm trong lòng sau những khó khăn.',
        'Đức hứa sẽ cố gắng mỗi ngày để xứng đáng với những điều Ngọc dành cho Đức.',
        'Yêu Ngọc rất là nhiều, Ngọc của Đức.',
      ],
      photoIndex: 6,
      signature: '- Đức ♥',
    },
  ] as NotebookPage[],

  letterTitle: 'Quyển sổ kỷ niệm',
  giftTagline: 'MÓN QUÀ DÀNH CHO NGƯỜI THƯƠNG',
  giftMessage:
    'Chúc mừng 1 năm bên nhau! Một buổi hẹn đi ăn món Ngọc thích và một cái ôm thật chặt nhé! ♥',

  finaleFooterTitle: 'Cảm ơn vì đã luôn ở bên nhau',
  finaleCounterLabel: 'MÌNH ĐÃ BÊN NHAU',
};
