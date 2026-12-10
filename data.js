// Dữ liệu tướng + lối chơi. Thêm style: thêm 1 object vào mảng `styles` của tướng.
// Tên tướng/skill lấy theo Wiki (riskofrain2.fandom.com). Chỉ gồm bản gốc + Survivors of the Void.
const IMG = "https://static.wikia.nocookie.net/riskofrain2_gamepedia_en/images/";

const SURVIVORS = [
  { id: "commando", name: "Commando", icon: IMG + "5/50/Commando.png/revision/latest/scale-to-width-down/128?cb=20200129200647",
    styles: [
      { name: "Phase Round cổ điển", desc: "Bắn liên tục, kích hoạt hiệu ứng đồ đều. Phase Round xuyên địch và địa hình.",
        skills: "Double Tap / Phase Round / Tactical Dive / Suppressive Fire" },
      { name: "Áp sát", desc: "Lao vào gần, dùng Phase Blast như shotgun, Tactical Slide để vừa trượt vừa bắn.",
        skills: "Double Tap / Phase Blast / Tactical Slide / Suppressive Fire" },
      { name: "Lựu đạn dọn bầy", desc: "Frag Grenade hồi nhanh, nổ diện rộng để dọn quái đông.",
        skills: "Double Tap / Phase Round / Tactical Dive / Frag Grenade" },
    ] },
  { id: "huntress", name: "Huntress", icon: IMG + "6/6f/Huntress.png/revision/latest/scale-to-width-down/128?cb=20200129200650",
    styles: [
      { name: "Thả diều", desc: "Strafe tự khoá mục tiêu, vừa chạy vừa bắn. Arrow Rain giữ chân bầy quái.",
        skills: "Strafe / Laser Glaive / Blink / Arrow Rain" },
      { name: "Bắn tỉa boss", desc: "Flurry bắn nhiều mũi khi chí mạng, Ballista dồn sát thương lớn lên boss.",
        skills: "Flurry / Laser Glaive / Phase Blink / Ballista" },
    ] },
  { id: "bandit", name: "Bandit", icon: IMG + "1/1f/Bandit.png/revision/latest?cb=20210326045945",
    styles: [
      { name: "Lights Out reset", desc: "Kết liễu bằng Lights Out để hồi lại toàn bộ kỹ năng, xoay vòng liên tục.",
        skills: "Burst / Serrated Dagger / Smoke Bomb / Lights Out" },
      { name: "Desperado cộng dồn", desc: "Mỗi lần kết liễu bằng Desperado làm phát bắn sau mạnh hơn.",
        skills: "Blast / Serrated Shiv / Smoke Bomb / Desperado" },
    ] },
  { id: "mul-t", name: "MUL-T", icon: IMG + "6/6f/MUL-T.png/revision/latest/scale-to-width-down/128?cb=20200129200652",
    styles: [
      { name: "Nailgun + Rebar", desc: "Retool đổi qua lại giữa súng đinh (kích hoạt đồ nhiều) và Rebar (bắn xuyên tầm xa).",
        skills: "Auto-Nailgun + Rebar Puncher / Blast Canister / Transport Mode / Retool" },
      { name: "Cưa cận chiến", desc: "Trâu bò, áp sát cưa liên tục, Transport Mode để lao vào và thoát ra.",
        skills: "Power-Saw + Scrap Launcher / Blast Canister / Transport Mode / Retool" },
    ] },
  { id: "engineer", name: "Engineer", icon: IMG + "d/d8/Engineer.png/revision/latest/scale-to-width-down/128?cb=20200129200649",
    styles: [
      { name: "Turret đứng thủ", desc: "Turret được hưởng đồ của bạn. Đặt chỗ hiểm, đứng giữ trận.",
        skills: "Bouncing Grenades / Pressure Mines / Bubble Shield / TR12 Gauss Auto-Turret" },
      { name: "Turret di động", desc: "Turret Carbonizer đi theo bạn, hợp lối đánh di chuyển liên tục.",
        skills: "Bouncing Grenades / Spider Mines / Thermal Harpoons / TR58 Carbonizer Turret" },
    ] },
  { id: "artificer", name: "Artificer", icon: IMG + "9/98/Artificer.png/revision/latest/scale-to-width-down/128?cb=20200129200643",
    styles: [
      { name: "Ion Surge bay lượn", desc: "Ion Surge vừa gây sát thương vừa đưa bạn lên cao, né đòn tốt.",
        skills: "Flame Bolt / Charged Nano-Bomb / Snapfreeze / Ion Surge" },
      { name: "Flamethrower", desc: "Đốt liên tục ở tầm gần, dồn sát thương rất lớn lên mục tiêu đứng yên.",
        skills: "Flame Bolt / Charged Nano-Bomb / Snapfreeze / Flamethrower" },
    ] },
  { id: "mercenary", name: "Mercenary", icon: IMG + "0/00/Mercenary.png/revision/latest/scale-to-width-down/128?cb=20200129200651",
    styles: [
      { name: "Eviscerate bất tử", desc: "Lướt liên tục, dùng Eviscerate để không bị đánh trúng trong lúc chém.",
        skills: "Laser Sword / Whirlwind / Blinding Assault / Eviscerate" },
      { name: "Focused Assault", desc: "Tụ lực lướt xa, Slicing Winds đánh được từ tầm trung.",
        skills: "Laser Sword / Rising Thunder / Focused Assault / Slicing Winds" },
    ] },
  { id: "rex", name: "REX", icon: IMG + "7/74/REX.png/revision/latest?cb=20200129200652",
    styles: [
      { name: "Tiêu chuẩn", desc: "Đánh tầm xa, kỹ năng tốn máu nên cần nguồn hồi máu ổn định.",
        skills: "DIRECTIVE: Inject / DIRECTIVE: Drill / DIRECTIVE: Disperse / Tangling Growth" },
      { name: "Hồi máu liên tục", desc: "Đổi máu lấy sát thương rồi hồi lại bằng quả từ DIRECTIVE: Harvest.",
        skills: "DIRECTIVE: Inject / Seed Barrage / Bramble Volley / DIRECTIVE: Harvest" },
    ] },
  { id: "loader", name: "Loader", icon: IMG + "2/25/Loader.png/revision/latest?cb=20200129235338",
    styles: [
      { name: "Grapple bay nhảy", desc: "Móc kéo để bay quanh bản đồ, đấm tích lực lấy tốc độ làm sát thương.",
        skills: "Knuckleboom / Grapple Fist / Charged Gauntlet / M551 Pylon" },
      { name: "Thunderslam", desc: "Nhảy lên rồi đập xuống, sát thương diện rộng.",
        skills: "Knuckleboom / Spiked Fist / Thunder Gauntlet / Thunderslam" },
    ] },
  { id: "acrid", name: "Acrid", icon: IMG + "8/8e/Acrid.png/revision/latest?cb=20200129235326",
    styles: [
      { name: "Poison", desc: "Độc gây sát thương theo % máu, mạnh với quái và boss nhiều máu.",
        skills: "Poison / Vicious Wounds / Neurotoxin / Caustic Leap / Epidemic" },
      { name: "Blight cộng dồn", desc: "Blight cộng dồn theo số đòn, hợp với tốc đánh cao.",
        skills: "Blight / Vicious Wounds / Ravenous Bite / Frenzied Leap / Epidemic" },
    ] },
  { id: "captain", name: "Captain", icon: IMG + "a/a9/Captain.png/revision/latest?cb=20200811155443",
    styles: [
      { name: "Hồi máu + Choáng", desc: "Beacon hồi máu và gây choáng, giữ vị trí an toàn cho cả đội.",
        skills: "Vulcan Shotgun / Power Tazer / Orbital Probe / Beacon: Healing + Beacon: Shocking" },
      { name: "Hack rương", desc: "Beacon: Hacking mở rương miễn phí, lấy đồ nhanh đầu game.",
        skills: "Vulcan Shotgun / Power Tazer / OGM-72 'DIABLO' Strike / Beacon: Hacking + Beacon: Resupply" },
    ] },
  { id: "railgunner", name: "Railgunner", dlc: "SotV", icon: IMG + "f/fe/Railgunner.png/revision/latest?cb=20220302014737",
    styles: [
      { name: "M99 bắn tỉa", desc: "Mỗi phát bắn trúng điểm yếu là chí mạng, Supercharge một phát cực mạnh lên boss.",
        skills: "XQR Smart Round System / M99 Sniper / Concussion Device / Supercharge" },
      { name: "HH44 + Cryocharge", desc: "Ngắm nhanh hơn, đóng băng mục tiêu, dễ chơi hơn khi quái đông.",
        skills: "XQR Smart Round System / HH44 Marksman / Polar Field Device / Cryocharge" },
    ] },
  { id: "void-fiend", name: "Void Fiend", dlc: "SotV", icon: IMG + "5/5b/Void_Fiend.png/revision/latest?cb=20220302014710",
    styles: [
      { name: "Quản lý Corruption", desc: "Đầy thanh Corruption thì kỹ năng chuyển sang dạng mạnh hơn. Suppress để quay về dạng thường.",
        skills: "Drown / Flood / Trespass / Suppress" },
    ] },
  { id: "heretic", name: "Heretic", hidden: true, icon: IMG + "8/81/Heretic.png/revision/latest?cb=20210326043605",
    styles: [
      { name: "Đủ 4 món Heresy", desc: "Không chọn được ở sảnh: cầm đủ 4 món Heresy cùng lúc trong 1 lượt chơi thì biến thành Heretic. Máu tự giảm theo thời gian.",
        skills: "Hungering Gaze / Slicing Maelstrom / Shadowfade / Ruin" },
    ] },
];
