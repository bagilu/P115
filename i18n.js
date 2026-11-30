"use strict";

window.P115_I18N = (() => {
  const supported = ["zh-TW", "en", "ja"];
  const urlLang = new URLSearchParams(location.search).get("lang");
  const saved = localStorage.getItem("p115-lang");
  const browser = (navigator.language || "zh-TW").toLowerCase();
  const normalize = (v) => {
    if (!v) return null;
    const s = String(v).toLowerCase();
    if (s.startsWith("ja")) return "ja";
    if (s.startsWith("en")) return "en";
    if (s.startsWith("zh")) return "zh-TW";
    return null;
  };
  const currentLang = normalize(urlLang) || normalize(saved) || normalize(browser) || "zh-TW";
  localStorage.setItem("p115-lang", currentLang);

  const EN = {
    "遠拍助手": "RemoteShot",
    "跨網路雙手機遠端拍攝系統": "Cross-Network Dual-Web Remote Camera System",
    "鏡頭端": "Camera",
    "遙控端": "Remote",
    "鏡頭端設定": "Camera Setup",
    "鏡頭端設定中": "Setting Up Camera",
    "鏡頭端已設定": "Camera Ready",
    "設為鏡頭端並顯示 QR Code": "Set as Camera and Show QR Code",
    "掃描以設為遙控端": "Scan to Set as Remote",
    "先啟動相機，再設為鏡頭端並顯示 QR Code。": "Start the camera first, then set this phone as the Camera and show the QR Code.",
    "按下按鈕後，系統會自動啟動相機並顯示 QR Code。": "Tap the button to automatically start the camera and show the QR Code.",
    "正在啟動鏡頭端並建立配對，請允許瀏覽器使用相機。": "Starting the Camera and pairing. Please allow camera access.",
    "重新嘗試": "Try Again",
    "重新建立配對": "Create New Pairing",
    "按下「設為鏡頭端並顯示 QR Code」並允許相機權限": "Tap “Set as Camera and Show QR Code” and allow camera access",
    "尚未建立配對": "Pairing not started",
    "未連線": "Not connected",
    "強制 TURN 測試（僅供驗證）": "Force TURN test (verification only)",
    "配對代碼": "Pairing code",
    "等待遙控端掃描……": "Waiting for the Remote to scan…",
    "QR Code 已顯示，等待遙控端掃描。": "QR Code is displayed. Waiting for the Remote to scan.",
    "QR Code 有效時間：": "QR Code valid for:",
    "連線路徑：": "Connection path:",
    "尚未建立": "Not established",
    "複製遙控端連結": "Copy Remote link",
    "結束遠端控制": "End remote control",
    "拍攝畫面": "Camera View",
    "尚未啟動相機": "Camera not started",
    "切換鏡頭": "Switch Camera",
    "按下「啟動相機」並允許相機權限": "Tap “Start Camera” and allow camera access",
    "拍攝後自動下載 JPG（儲存至瀏覽器下載位置）": "Automatically download JPG after capture (to the browser download location)",
    "啟動相機": "Start Camera",
    "關閉相機": "Stop Camera",
    "間隔拍攝中": "Interval shooting",
    "等待下一張……": "Waiting for next photo…",
    "停止間隔拍攝": "Stop interval shooting",
    "最近拍攝": "Latest Photo",
    "下載 JPG": "Download JPG",
    "清除照片": "Clear Photo",
    "技術文件": "Technical Notes",
    "學生作品 · P115 RemoteShot": "Student Project · P115 RemoteShot",
    "使用分析與隱私說明": "Analytics & Privacy",
    "網站使用分析": "Website Analytics",
    "照片與預覽": "Photos & Preview",
    "返回 P115": "Back to P115",
    "遙控拍攝": "Remote Shooting",
    "正在讀取配對資訊……": "Reading pairing information…",
    "預設不傳送鏡頭端畫面。需要確認構圖時，可查看 10 秒即時預覽。": "The Camera view is not streamed by default. Use a 10-second live preview when you need to check framing.",
    "查看 10 秒預覽": "Preview for 10 Seconds",
    "延長 10 秒": "Extend 10 Seconds",
    "等待與鏡頭端建立連線": "Waiting to connect to the Camera",
    "間隔拍攝": "Interval Shooting",
    "按下開始後，第一張會在設定的 N 秒後拍攝。": "After starting, the first photo will be taken after the selected N seconds.",
    "每隔": "Every",
    "秒": "sec",
    "共拍": "Take",
    "張": "photos",
    "常用間隔": "Common intervals",
    "10 秒": "10 sec",
    "30 秒": "30 sec",
    "60 秒": "60 sec",
    "5 分鐘": "5 min",
    "開始間隔拍攝": "Start Interval Shooting",
    "配對": "Pairing",
    "拍攝張數": "Photos taken",
    "連線路徑": "Connection path",
    "建立中": "Connecting",
    "中斷連線": "Disconnect",
    "使用另一支手機掃描，設為遙控端": "Scan with another phone to set it as the Remote",
    "慈濟大學": "Tzu Chi University",
    "經營管理學系": "Department of Business Management",
    "好玩實驗室（SBI Lab）": "SBI Lab",
    "公共價值與數位治理：本版以 WCAG 2.2 AA 為改善目標；SDG、OER 與 SBI-SC 依 v3.8 採「有證據才標示」，本版不宣稱尚未完成驗收的識別。": "Public value & digital governance: this version treats WCAG 2.2 AA as an improvement target. SDG, OER and SBI-SC identifiers are shown only when supported by evidence and completed review.",
    "一般模式優先使用 WebRTC 直接連線；嚴格網路環境下自動改用 Metered TURN。即時預覽每次 10 秒，可延長 10 秒；間隔拍攝由鏡頭端本地計時，遙控端只送出一次設定，因此不依賴每張照片都重新傳送遠端指令。": "Normal mode prefers a direct WebRTC connection and automatically falls back to Metered TURN on restrictive networks. Live preview runs for 10 seconds and can be extended by 10 seconds. Interval timing runs locally on the Camera, so the Remote sends the schedule only once.",
    "配對由 Supabase Edge Functions 管理，QR Code 五分鐘內有效，同一配對僅允許一台遙控端；照片不會上傳至 Supabase 或 Metered。Metered Free 20GB credentials API 不帶 region 參數。": "Pairing is managed by Supabase Edge Functions. The QR Code is valid for five minutes and only one Remote can control a pairing. Photos are not uploaded to Supabase or Metered. The Metered Free 20GB credentials API is called without a region parameter.",
    "遠端快門與間隔拍攝控制透過 WebRTC DataChannel 傳送。間隔拍攝的計時器在鏡頭端執行；遙控端設定 N 秒與 M 張後，鏡頭端依排程拍攝並逐張回報。鏡頭端頁面應保持開啟；若手機瀏覽器進入深度休眠，作業系統可能延後 JavaScript 計時器。": "Remote shutter and interval commands are sent through a WebRTC DataChannel. Interval timing runs on the Camera; after the Remote sets N seconds and M photos, the Camera follows the schedule and reports each capture. Keep the Camera page open because deep sleep may delay JavaScript timers.",
    "一般模式自動選擇直接連線或 TURN 中繼；10 秒即時預覽仍為按需啟動。": "Normal mode automatically chooses a direct connection or TURN relay; the 10-second live preview remains on demand.",
    "P115 首頁依 SBI-P-SDS v3.8 載入 P101 集中式匿名網站使用分析。分析用途為了解首頁瀏覽、估計訪客、工作階段、可見／活躍時間、裝置類型及來源網域。依規範不主動蒐集姓名、Email、原始 IP 或跨專案 Auth 身分；基礎網站服務本身仍可能產生基礎設施存取日誌。": "The P115 home page loads P101 centralized anonymous website analytics under SBI-P-SDS v3.8 to understand page views, estimated visitors, sessions, visible/active time, device type and referrer domain. It does not intentionally collect names, email addresses, raw IP addresses or cross-project Auth identities; underlying infrastructure may still generate access logs.",
    "分析服務故障或遭阻擋時，不應影響 P115 的相機、配對、遠端快門與間隔拍攝功能。": "If analytics is unavailable or blocked, P115 camera, pairing, remote shutter and interval shooting should continue to work.",
    "拍攝照片與即時預覽不寫入 P115 Supabase Database，也不儲存在 Metered。照片留在鏡頭端，並依瀏覽器能力下載至使用者裝置。": "Captured photos and live previews are not written to the P115 Supabase Database or stored by Metered. Photos remain on the Camera and are downloaded to the user's device according to browser capabilities."
  };

  const JA = {
    "遠拍助手": "遠隔撮影アシスタント",
    "跨網路雙手機遠端拍攝系統": "異なるネットワーク間で使える2台スマートフォン遠隔撮影システム",
    "鏡頭端": "カメラ側",
    "遙控端": "リモコン側",
    "鏡頭端設定": "カメラ側の設定",
    "鏡頭端設定中": "カメラ側を設定中",
    "鏡頭端已設定": "カメラ側の設定完了",
    "設為鏡頭端並顯示 QR Code": "カメラ側に設定してQRコードを表示",
    "掃描以設為遙控端": "スキャンしてリモコン側に設定",
    "先啟動相機，再設為鏡頭端並顯示 QR Code。": "先にカメラを起動し、このスマートフォンをカメラ側に設定してQRコードを表示します。",
    "按下按鈕後，系統會自動啟動相機並顯示 QR Code。": "ボタンを押すと、カメラが自動的に起動してQRコードを表示します。",
    "正在啟動鏡頭端並建立配對，請允許瀏覽器使用相機。": "カメラ側を起動してペアリングしています。カメラへのアクセスを許可してください。",
    "重新嘗試": "再試行",
    "重新建立配對": "新しいペアリングを作成",
    "按下「設為鏡頭端並顯示 QR Code」並允許相機權限": "「カメラ側に設定してQRコードを表示」を押し、カメラへのアクセスを許可してください",
    "尚未建立配對": "まだペアリングされていません",
    "未連線": "未接続",
    "強制 TURN 測試（僅供驗證）": "TURN 強制テスト（検証用）",
    "配對代碼": "ペアリングコード",
    "等待遙控端掃描……": "リモコン側のスキャンを待っています…",
    "QR Code 已顯示，等待遙控端掃描。": "QRコードを表示しました。リモコン側のスキャンを待っています。",
    "QR Code 有效時間：": "QRコード有効時間：",
    "連線路徑：": "接続経路：",
    "尚未建立": "未確立",
    "複製遙控端連結": "リモコン側リンクをコピー",
    "結束遠端控制": "遠隔操作を終了",
    "拍攝畫面": "撮影画面",
    "尚未啟動相機": "カメラはまだ起動していません",
    "切換鏡頭": "カメラ切替",
    "按下「啟動相機」並允許相機權限": "「カメラを起動」を押してカメラへのアクセスを許可してください",
    "拍攝後自動下載 JPG（儲存至瀏覽器下載位置）": "撮影後にJPGを自動ダウンロード（ブラウザのダウンロード先に保存）",
    "啟動相機": "カメラを起動",
    "關閉相機": "カメラを停止",
    "間隔拍攝中": "インターバル撮影中",
    "等待下一張……": "次の撮影を待っています…",
    "停止間隔拍攝": "インターバル撮影を停止",
    "最近拍攝": "最新の写真",
    "下載 JPG": "JPGをダウンロード",
    "清除照片": "写真を消去",
    "技術文件": "技術情報",
    "學生作品 · P115 RemoteShot": "学生作品 · P115 RemoteShot",
    "使用分析與隱私說明": "利用分析とプライバシー",
    "網站使用分析": "ウェブサイト利用分析",
    "照片與預覽": "写真とプレビュー",
    "返回 P115": "P115 に戻る",
    "遙控拍攝": "リモート撮影",
    "正在讀取配對資訊……": "ペアリング情報を読み込んでいます…",
    "預設不傳送鏡頭端畫面。需要確認構圖時，可查看 10 秒即時預覽。": "通常はカメラ側の映像を送信しません。構図を確認したいときだけ10秒間のライブプレビューを表示できます。",
    "查看 10 秒預覽": "10秒プレビュー",
    "延長 10 秒": "10秒延長",
    "等待與鏡頭端建立連線": "カメラ側への接続を待っています",
    "間隔拍攝": "インターバル撮影",
    "按下開始後，第一張會在設定的 N 秒後拍攝。": "開始後、最初の1枚は設定したN秒後に撮影されます。",
    "每隔": "間隔",
    "秒": "秒",
    "共拍": "合計",
    "張": "枚",
    "常用間隔": "よく使う間隔",
    "10 秒": "10秒",
    "30 秒": "30秒",
    "60 秒": "60秒",
    "5 分鐘": "5分",
    "開始間隔拍攝": "インターバル撮影を開始",
    "配對": "ペアリング",
    "拍攝張數": "撮影枚数",
    "連線路徑": "接続経路",
    "建立中": "接続中",
    "中斷連線": "接続を切断",
    "使用另一支手機掃描，設為遙控端": "別のスマートフォンでスキャンしてリモコン側に設定",
    "慈濟大學": "慈済大学",
    "經營管理學系": "経営管理学科",
    "好玩實驗室（SBI Lab）": "SBI Lab",
    "公共價值與數位治理：本版以 WCAG 2.2 AA 為改善目標；SDG、OER 與 SBI-SC 依 v3.8 採「有證據才標示」，本版不宣稱尚未完成驗收的識別。": "公共価値とデジタルガバナンス：本版は WCAG 2.2 AA を改善目標とし、SDG・OER・SBI-SC は根拠と審査が整った場合のみ表示します。",
    "一般模式優先使用 WebRTC 直接連線；嚴格網路環境下自動改用 Metered TURN。即時預覽每次 10 秒，可延長 10 秒；間隔拍攝由鏡頭端本地計時，遙控端只送出一次設定，因此不依賴每張照片都重新傳送遠端指令。": "通常は WebRTC の直接接続を優先し、制限の厳しいネットワークでは Metered TURN に自動的に切り替えます。ライブプレビューは10秒間で、10秒延長できます。インターバル撮影はカメラ側で計時します。",
    "配對由 Supabase Edge Functions 管理，QR Code 五分鐘內有效，同一配對僅允許一台遙控端；照片不會上傳至 Supabase 或 Metered。Metered Free 20GB credentials API 不帶 region 參數。": "ペアリングは Supabase Edge Functions で管理します。QRコードは5分間有効で、1つのペアリングにつきリモコン側は1台のみです。写真は Supabase や Metered へアップロードされません。Metered Free 20GB の credentials API では region パラメータを使用しません。",
    "遠端快門與間隔拍攝控制透過 WebRTC DataChannel 傳送。間隔拍攝的計時器在鏡頭端執行；遙控端設定 N 秒與 M 張後，鏡頭端依排程拍攝並逐張回報。鏡頭端頁面應保持開啟；若手機瀏覽器進入深度休眠，作業系統可能延後 JavaScript 計時器。": "リモートシャッターとインターバル撮影の指示は WebRTC DataChannel で送信します。タイマーはカメラ側で動作し、リモコン側が N 秒・M 枚を設定すると、カメラ側が予定に沿って撮影し進捗を返します。深いスリープ状態では JavaScript タイマーが遅れる場合があります。",
    "一般模式自動選擇直接連線或 TURN 中繼；10 秒即時預覽仍為按需啟動。": "通常モードでは直接接続または TURN 中継を自動選択し、10秒プレビューは必要なときだけ起動します。",
    "P115 首頁依 SBI-P-SDS v3.8 載入 P101 集中式匿名網站使用分析。分析用途為了解首頁瀏覽、估計訪客、工作階段、可見／活躍時間、裝置類型及來源網域。依規範不主動蒐集姓名、Email、原始 IP 或跨專案 Auth 身分；基礎網站服務本身仍可能產生基礎設施存取日誌。": "P115 のトップページは SBI-P-SDS v3.8 に基づき P101 の集中型匿名アクセス分析を読み込みます。閲覧数、推定訪問者、セッション、表示・アクティブ時間、端末種類、参照元ドメインの把握を目的とし、氏名、メールアドレス、生のIPアドレス、プロジェクト横断のAuth識別情報を意図的に収集しません。",
    "分析服務故障或遭阻擋時，不應影響 P115 的相機、配對、遠端快門與間隔拍攝功能。": "分析サービスが利用できない場合でも、P115 のカメラ、ペアリング、リモートシャッター、インターバル撮影には影響しない設計です。",
    "拍攝照片與即時預覽不寫入 P115 Supabase Database，也不儲存在 Metered。照片留在鏡頭端，並依瀏覽器能力下載至使用者裝置。": "撮影写真とライブプレビューは P115 Supabase Database に書き込まず、Metered にも保存しません。写真はカメラ側に残り、ブラウザの機能に応じて利用者の端末へダウンロードされます。"
  };

  const dictionaries = { en: EN, ja: JA };
  let applying = false;

  function translateText(source) {
    if (currentLang === "zh-TW" || !source) return source;
    const dict = dictionaries[currentLang];
    const trimmed = source.trim();
    if (dict[trimmed]) return source.replace(trimmed, dict[trimmed]);

    const replacements = [
      [/^相機已啟動/, currentLang === "ja" ? "カメラを起動しました" : "Camera started"],
      [/^建立配對失敗：/, currentLang === "ja" ? "ペアリング作成に失敗：" : "Pairing failed: "],
      [/^建立房間失敗：/, currentLang === "ja" ? "ペアリング作成に失敗：" : "Pairing failed: "],
      [/^正在建立 Supabase Realtime 房間……$/, currentLang === "ja" ? "Supabase Realtime でペアリングを準備しています…" : "Preparing pairing via Supabase Realtime…"],
      [/^QR Code 已顯示，等待遙控端掃描。$/, currentLang === "ja" ? "QRコードを表示しました。リモコン側でスキャンしてください。" : "QR Code ready. Scan it with the Remote."],
      [/^遙控端已加入，正在建立點對點連線。$/, currentLang === "ja" ? "リモコン側が参加しました。接続を確立しています。" : "Remote joined. Establishing connection."],
      [/^遠端快門已連線。$/, currentLang === "ja" ? "リモートシャッターが接続されました。" : "Remote shutter connected."],
      [/^遙控端現在可以按下遠端快門。$/, currentLang === "ja" ? "リモコン側から撮影できます。" : "The Remote can now take photos."],
      [/^鏡頭端已接受配對，正在建立 WebRTC 連線。$/, currentLang === "ja" ? "カメラ側がペアリングを受け入れました。WebRTC 接続を確立しています。" : "Camera accepted pairing. Establishing WebRTC connection."],
      [/^此鏡頭端已有其他遙控端連線。$/, currentLang === "ja" ? "このカメラ側にはすでに別のリモコン側が接続されています。" : "Another Remote is already connected to this Camera."],
      [/^已送出快門指令，等待鏡頭端拍攝……$/, currentLang === "ja" ? "撮影指示を送信しました。カメラ側の撮影を待っています…" : "Shutter command sent. Waiting for the Camera…"],
      [/^未收到拍攝結果，請確認鏡頭端仍保持開啟。$/, currentLang === "ja" ? "撮影結果を受信できません。カメラ側の画面が開いているか確認してください。" : "No capture result received. Make sure the Camera page is still open."],
      [/^鏡頭端已結束遠端控制。$/, currentLang === "ja" ? "カメラ側が遠隔操作を終了しました。" : "The Camera ended remote control."],
      [/^遠端拍攝已結束$/, currentLang === "ja" ? "遠隔撮影は終了しました" : "Remote shooting ended"],
      [/^QR Code 缺少必要的配對資訊。$/, currentLang === "ja" ? "QRコードに必要なペアリング情報がありません。" : "The QR Code is missing pairing information."],
      [/^正在驗證短效配對並取得遙控權限……$/, currentLang === "ja" ? "ペアリングを確認してリモコン権限を取得しています…" : "Validating pairing and acquiring Remote control…"],
      [/^無法加入：/, currentLang === "ja" ? "参加できません：" : "Unable to join: "],
      [/^連線中$/, currentLang === "ja" ? "接続中" : "Connecting"],
      [/^已連線$/, currentLang === "ja" ? "接続済み" : "Connected"],
      [/^錯誤$/, currentLang === "ja" ? "エラー" : "Error"],
      [/^等待掃描$/, currentLang === "ja" ? "スキャン待ち" : "Waiting for scan"],
      [/^直接連線/, currentLang === "ja" ? "直接接続" : "Direct connection"],
      [/^TURN 中繼/, currentLang === "ja" ? "TURN 中継" : "TURN relay"]
    ];
    for (const [rx, value] of replacements) if (rx.test(trimmed)) return source.replace(trimmed, trimmed.replace(rx, value));
    return source;
  }

  function apply(root = document.body) {
    if (!root || currentLang === "zh-TW" || applying) return;
    applying = true;
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    for (const node of nodes) {
      const next = translateText(node.nodeValue);
      if (next !== node.nodeValue) node.nodeValue = next;
    }
    root.querySelectorAll?.("[aria-label], [title], [placeholder]").forEach((el) => {
      for (const attr of ["aria-label","title","placeholder"]) {
        if (el.hasAttribute(attr)) el.setAttribute(attr, translateText(el.getAttribute(attr)));
      }
    });
    applying = false;
  }

  function setLanguage(lang) {
    const normalized = normalize(lang) || "zh-TW";
    localStorage.setItem("p115-lang", normalized);
    const u = new URL(location.href);
    u.searchParams.set("lang", normalized);
    location.href = u.href;
  }

  function setupSwitcher() {
    document.querySelectorAll("[data-p115-lang]").forEach((button) => {
      const lang = button.dataset.p115Lang;
      button.classList.toggle("active", normalize(lang) === currentLang);
      button.setAttribute("aria-pressed", normalize(lang) === currentLang ? "true" : "false");
      button.addEventListener("click", () => setLanguage(lang));
    });
  }

  document.documentElement.lang = currentLang === "ja" ? "ja" : currentLang === "en" ? "en" : "zh-Hant";
  if (currentLang === "ja") document.title = document.title.replace("遠拍助手 RemoteShot", "遠隔撮影アシスタント RemoteShot").replace("鏡頭端", "カメラ側").replace("遙控端", "リモコン側").replace("使用分析與隱私說明", "利用分析とプライバシー");
  if (currentLang === "en") document.title = document.title.replace("遠拍助手 RemoteShot", "RemoteShot").replace("鏡頭端", "Camera").replace("遙控端", "Remote").replace("使用分析與隱私說明", "Analytics & Privacy");
  document.addEventListener("DOMContentLoaded", () => {
    setupSwitcher();
    apply(document.body);
    const observer = new MutationObserver((mutations) => {
      if (applying) return;
      for (const mutation of mutations) {
        if (mutation.type === "characterData") {
          const node = mutation.target;
          const next = translateText(node.nodeValue);
          if (next !== node.nodeValue) { applying = true; node.nodeValue = next; applying = false; }
        } else {
          mutation.addedNodes.forEach((node) => {
            if (node.nodeType === Node.ELEMENT_NODE) apply(node);
            else if (node.nodeType === Node.TEXT_NODE) {
              const next = translateText(node.nodeValue);
              if (next !== node.nodeValue) { applying = true; node.nodeValue = next; applying = false; }
            }
          });
        }
      }
    });
    observer.observe(document.body, { subtree: true, childList: true, characterData: true });
  });

  return { currentLang, setLanguage, translateText };
})();
