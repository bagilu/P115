"use strict";

(() => {
  const lang = window.P115_I18N?.currentLang || "zh-TW";
  const dict = {
    en: {
      "痛點": "Pain Points",
      "團體照或自拍，總是要麻煩別人": "Group photos and self-portraits often require someone else's help",
      "想一起入鏡，卻常常需要請路人、朋友或同學幫忙按快門。": "If you want to be in the photo too, you often have to ask a passerby, friend, or classmate to press the shutter.",
      "活動照片總是不自然": "Event photos often feel unnatural",
      "有人一直站在相機旁操作，大家容易看鏡頭、擺姿勢。若能自己定時拍攝，就更容易留下自然的互動畫面。": "When someone stays beside the camera, people tend to look at it and pose. Automatic interval shooting makes it easier to capture natural interaction.",
      "專題簡介": "Project Overview",
      "兩支手機的遠端拍攝系統。一支手機作為鏡頭端，另一支手機作為遙控端。除了單張拍照，也可設定間隔拍攝，例如每隔 10 秒拍攝一張。": "A two-phone remote photography system. One phone acts as the Camera and the other as the Remote. In addition to single shots, interval shooting can be configured, for example one photo every 10 seconds.",
      "鏡頭端": "Camera",
      "放置在拍攝位置，負責真正拍照，建議搭配腳架使用。": "Place this phone at the shooting position to take the actual photos. A tripod is recommended.",
      "遙控端": "Remote",
      "拿在手上，負責遠端快門、10 秒即時預覽與間隔拍攝設定。": "Hold this phone to control the remote shutter, 10-second live preview, and interval shooting.",
      "用途": "Uses",
      "團體拍照": "Group Photos",
      "讓原本負責拍照的人也能一起入鏡。": "Let the person who would normally take the photo join the group.",
      "自拍": "Self-Portraits",
      "手機放遠一點，也能從另一支手機控制快門。": "Place the camera farther away and control the shutter from another phone.",
      "自然記錄": "Natural Moments",
      "拍攝會議、課堂或活動較自然的現場氣氛。": "Capture more natural moments during meetings, classes, or events.",
      "操作步驟": "How to Use",
      "第一支手機：鏡頭端": "Phone 1: Camera",
      "進入本系統後，按「設為鏡頭端並顯示 QR Code」。系統會自動啟動相機並產生 QR Code。": "Open this system and tap “Set as Camera and Show QR Code”. The camera will start automatically and a QR Code will be generated.",
      "第二支手機：遙控端": "Phone 2: Remote",
      "掃描第一支手機顯示的 QR Code，即可開始遠端預覽、拍照或設定間隔拍攝。": "Scan the QR Code shown on the first phone to start remote preview, take photos, or configure interval shooting.",
      "主要技術": "Core Technologies",
      "系統優先使用 WebRTC 直接連線；網路環境無法直連時，自動使用 TURN 中繼。照片保留在鏡頭端，不上傳至 P115 資料庫。": "The system prefers a direct WebRTC connection and automatically falls back to TURN relay when direct connection is unavailable. Photos remain on the Camera and are not uploaded to the P115 database.",
      "開始設定鏡頭端": "Set Up Camera",
      "已有另一支手機顯示 QR Code？請直接掃描 QR Code，不需從首頁進入。": "Already have a QR Code on another phone? Scan it directly; you do not need to start from this page."
    },
    ja: {
      "痛點": "課題",
      "團體照或自拍，總是要麻煩別人": "グループ写真やセルフ撮影では、いつも誰かに頼む必要がある",
      "想一起入鏡，卻常常需要請路人、朋友或同學幫忙按快門。": "自分も一緒に写りたいのに、通行人や友人、学生にシャッターを押してもらうことがよくあります。",
      "活動照片總是不自然": "イベント写真が不自然になりやすい",
      "有人一直站在相機旁操作，大家容易看鏡頭、擺姿勢。若能自己定時拍攝，就更容易留下自然的互動畫面。": "誰かがカメラのそばで操作していると、参加者はカメラを意識してポーズを取りがちです。インターバル撮影なら、より自然なやり取りを残しやすくなります。",
      "專題簡介": "プロジェクト概要",
      "兩支手機的遠端拍攝系統。一支手機作為鏡頭端，另一支手機作為遙控端。除了單張拍照，也可設定間隔拍攝，例如每隔 10 秒拍攝一張。": "2台のスマートフォンを使う遠隔撮影システムです。1台をカメラ側、もう1台をリモコン側として使用します。1枚撮影だけでなく、たとえば10秒ごとに1枚撮影するインターバル撮影も設定できます。",
      "鏡頭端": "カメラ側",
      "放置在拍攝位置，負責真正拍照，建議搭配腳架使用。": "撮影位置に置き、実際の撮影を行います。三脚の使用をおすすめします。",
      "遙控端": "リモコン側",
      "拿在手上，負責遠端快門、10 秒即時預覽與間隔拍攝設定。": "手元でリモートシャッター、10秒ライブプレビュー、インターバル撮影を操作します。",
      "用途": "用途",
      "團體拍照": "グループ写真",
      "讓原本負責拍照的人也能一起入鏡。": "撮影係の人も一緒に写真へ入れます。",
      "自拍": "セルフ撮影",
      "手機放遠一點，也能從另一支手機控制快門。": "カメラ側を離れた場所に置いても、もう1台のスマートフォンからシャッターを操作できます。",
      "自然記錄": "自然な記録",
      "拍攝會議、課堂或活動較自然的現場氣氛。": "会議、授業、イベントなどの自然な雰囲気を記録できます。",
      "操作步驟": "操作手順",
      "第一支手機：鏡頭端": "1台目：カメラ側",
      "進入本系統後，按「設為鏡頭端並顯示 QR Code」。系統會自動啟動相機並產生 QR Code。": "このシステムを開き、「カメラ側に設定してQRコードを表示」を押します。カメラが自動的に起動し、QRコードが表示されます。",
      "第二支手機：遙控端": "2台目：リモコン側",
      "掃描第一支手機顯示的 QR Code，即可開始遠端預覽、拍照或設定間隔拍攝。": "1台目に表示されたQRコードを読み取ると、リモートプレビュー、撮影、インターバル撮影を開始できます。",
      "主要技術": "主要技術",
      "系統優先使用 WebRTC 直接連線；網路環境無法直連時，自動使用 TURN 中繼。照片保留在鏡頭端，不上傳至 P115 資料庫。": "WebRTC の直接接続を優先し、直接接続できないネットワーク環境では TURN 中継へ自動的に切り替えます。写真はカメラ側に保存され、P115 データベースへアップロードされません。",
      "開始設定鏡頭端": "カメラ側の設定を開始",
      "已有另一支手機顯示 QR Code？請直接掃描 QR Code，不需從首頁進入。": "別のスマートフォンにQRコードが表示されている場合は、そのQRコードを直接読み取ってください。トップページから入る必要はありません。"
    }
  };

  function translate(root=document.body){
    if (lang === "zh-TW") return;
    const map=dict[lang]||{};
    const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);
    const nodes=[];
    while(walker.nextNode()) nodes.push(walker.currentNode);
    for(const node of nodes){
      const raw=node.nodeValue;
      const t=raw.trim();
      if(map[t]) node.nodeValue=raw.replace(t,map[t]);
    }
    document.querySelectorAll("img[alt]").forEach(img=>{
      if(lang==="en" && img.alt.includes("鏡頭端")) img.alt="Illustration of a Camera phone and a Remote phone paired by QR Code for remote photography";
      if(lang==="ja" && img.alt.includes("鏡頭端")) img.alt="QRコードでペアリングされたカメラ側とリモコン側のスマートフォンによる遠隔撮影のイメージ";
    });
  }

  document.addEventListener("DOMContentLoaded",()=>{
    translate();
    const link=document.querySelector("#startCameraLink");
    if(link){
      const u=new URL("camera.html",location.href);
      u.searchParams.set("lang",lang);
      link.href=u.href;
    }
  });
})();