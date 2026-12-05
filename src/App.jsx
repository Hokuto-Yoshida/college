import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence, useMotionValue, useTransform } from 'framer-motion';
import { Layers, Activity, ChevronDown, MapPin, X, ArrowUpDown, Building2, ArrowUpCircle, ArrowDownCircle, Settings, User } from 'lucide-react';
import './index.css';
import { buildings } from './data/buildings';
import { CampusMap } from './components/CampusMap';
import { TransitionOverlay } from './components/TransitionOverlay';
import { SpiralNav } from './components/SpiralNav';
import { Classroom, floor0ShelfScrollDistance } from './components/Classroom';
import { AdminDashboard } from './components/AdminDashboard';
import { AdminLoginModal } from './components/AdminLoginModal';
import { getAdminPassword } from './data/adminAuth';
import { IntroSequence } from './components/IntroSequence';
import { ScrollHint } from './components/ScrollHint';
import { MainBuildingIntro } from './components/MainBuildingIntro';
import { FloorIntro } from './components/FloorIntro';
import { Floor2Intro } from './components/Floor2Intro';
import { Floor3Intro } from './components/Floor3Intro';
import { Floor4Intro } from './components/Floor4Intro';
import { Floor5Intro } from './components/Floor5Intro';
import { Floor6Intro } from './components/Floor6Intro';
import { Floor7Intro } from './components/Floor7Intro';
import { useLectures } from './hooks/useLectures';
import { useFloor0Books } from './hooks/useFloor0Books';

// Assets
import imgExterior from './assets/exterior.png';
import imgAnnex from './assets/annex_exterior.png';
import imgLab from './assets/lab.png';
import imgStairsSky from './assets/stairs_sky.jpg';
import imgStairsBg from './assets/stairs_bg.png';
import viewLow from './assets/view_low.png'; // 1F
import view2F from './assets/view_2f.png';   // 2F
import viewMid from './assets/view_mid.png'; // 3F
import view4F from './assets/view_4f.png';   // 4F
import viewHigh from './assets/view_high.png'; // 5F
import view6F from './assets/view_6f.png';   // 6F
import viewRoof from './assets/view_roof.png'; // 7F
import imgFloor0Hall from './assets/floor_0f_hall.jpg'; // 0F 背景（本棚ゾーン・入った直後の広間）
import imgFloor0ShelfNear from './assets/floor_0f_shelf_near.jpg'; // 0F 背景（本棚ゾーン・本棚に近づいたところ）
import imgFloor0Table from './assets/floor_0f_table_marble.jpg'; // 0F 背景（テーブルゾーン・学びの準備室。薄い大理石のテーブル）
import imgFloorBgB1 from './assets/floor_bg_B1.png';
import imgFloorBg from './assets/floor_bg2.png'; // 各階背景
import imgFloorBg6F from './assets/floor_bg.png'; // 6F背景
import imgFloor6Reveal from './assets/floor_6f_reveal.png'; // 6F reveal背景
import imgCurtainLeft from './assets/floor_curtain_left.png';
import imgCurtainRight from './assets/floor_curtain_right.png';
import imgFloor7RevealMid from './assets/floor_7f_reveal_mid.png'; // 7F クロスフェード2枚目
import imgFloor7Reveal from './assets/floor_7f_reveal.png'; // 7F reveal背景
import imgDoor7Left from './assets/floor7_door_left.png'; // 7F 本棚ドア（左）
import imgDoor7Right from './assets/floor7_door_right.png'; // 7F 本棚ドア（右）
import imgFloor6Room from './assets/floor_6f_room.png'; // 6F 部屋に入ったあとの背景
import imgFloor5Hallway from './assets/floor_5f_hallway.png'; // 5F 到着時の背景
import imgFloor5RevealMid from './assets/floor_5f_reveal_mid.png'; // 5F クロスフェード2枚目
import imgFloor5Reveal from './assets/floor_5f_reveal.png'; // 5F クロスフェード最終（扉前）
import imgDoor5Left from './assets/floor5_door_left.png'; // 5F 扉（左）
import imgDoor5Right from './assets/floor5_door_right.png'; // 5F 扉（右）
import imgFloor5Room from './assets/floor_5f_room.png'; // 5F 部屋に入ったあとの背景
import imgFloor4Hallway from './assets/floor_4f_hallway.png'; // 4F 到着時の背景
import imgFloor4Reveal from './assets/floor_4f_reveal.png'; // 4F クロスフェード（扉前）
import imgDoor4Left from './assets/floor4_door_left.png'; // 4F 扉（左）
import imgDoor4Right from './assets/floor4_door_right.png'; // 4F 扉（右）
import imgFloor4Room from './assets/floor_4f_room.png'; // 4F 部屋に入ったあとの背景
import imgFloor3Hallway from './assets/floor_3f_hallway.png'; // 3F 到着時の背景
import imgFloor3Reveal from './assets/floor_3f_reveal.png'; // 3F クロスフェード（扉前）
import imgDoor3Left from './assets/floor3_door_left.png'; // 3F 扉（左）
import imgDoor3Right from './assets/floor3_door_right.png'; // 3F 扉（右）
import imgFloor3Room from './assets/floor_3f_room.png'; // 3F 部屋に入ったあとの背景
import imgFloor2Hallway from './assets/floor_2f_hallway.png'; // 2F 到着時の背景
import imgFloor2Reveal from './assets/floor_2f_reveal.png'; // 2F クロスフェード（扉前）
import imgDoor2Left from './assets/floor2_door_left.png'; // 2F 扉（左）
import imgDoor2Right from './assets/floor2_door_right.png'; // 2F 扉（右）
import imgFloor2Room from './assets/floor_2f_room.png'; // 2F 部屋に入ったあとの背景
import imgFloor7Room from './assets/floor_7f_room.png'; // 7F 部屋に入ったあとの背景（スクロール後）
import imgFloor7RoomEntry from './assets/floor_7f_room_entry.png'; // 7F 部屋に入った直後の背景（スクロール前）
import lobbyMain from './assets/lobby_main.png';
import lobbyAnnex from './assets/lobby_annex.png';
import { floorLabel } from './data/floors';

const LoadingScreen = () => (
  <div style={{ height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', background: '#000' }}>
    <motion.div
      animate={{ rotate: 360 }}
      transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
      style={{ width: 50, height: 50, border: '2px solid rgba(255,255,255,0.1)', borderTopColor: '#81e6d9', borderRadius: '50%' }}
    />
    <p style={{ marginTop: 24, fontSize: 14, color: '#81e6d9', letterSpacing: '0.2em' }}>MIND UNIVERSITY LOADING</p>
  </div>
);

// Word原稿で大きくしてあるキーワード（本文10.5ptに対して16pt）。行間は本文に揃える
const WordEm = ({ children }) => (
  <span style={{ fontSize: '1.52em', lineHeight: 1 }}>{children}</span>
);


// 建物・階ごとの URL（例: /main/2F）。URL を開くとその階から始まり、ブラウザの「戻る」で前の階に戻れる
// 0F だけは中のゾーンも URL にする（/main/0F は本棚ゾーン、/main/0F/pickup はピックアップ）
// ※ 新しい建物を足したら netlify.toml の redirects にもその建物のパスを追加する
const FLOOR0_ZONE_PATHS = ['pickup']; // 0F のゾーンのうち、URL に付けるもの（本棚ゾーンは付けない）

function parseLocationPath(pathname) {
  const [buildingId, floorId, zone] = decodeURIComponent(pathname).split('/').filter(Boolean);
  const building = buildings.find((b) => b.id === buildingId);
  if (!building) return { buildingId: null, floorId: null, floor0Zone: null };
  const floor = (building.floors || []).find((f) => f.id === floorId);
  const floor0Zone = floor?.id === '0F' && FLOOR0_ZONE_PATHS.includes(zone) ? zone : null;
  return { buildingId: building.id, floorId: floor ? floor.id : null, floor0Zone };
}

function buildLocationPath(buildingId, floorId, floor0Zone = null) {
  if (!buildingId) return '/';
  if (!floorId) return `/${buildingId}`;
  return floorId === '0F' && floor0Zone ? `/${buildingId}/${floorId}/${floor0Zone}` : `/${buildingId}/${floorId}`;
}

function App() {
  const [loading, setLoading] = useState(true);
  // 開いた URL が建物・階を指していれば、オープニングを飛ばしてそこから始める
  const [initialLocation] = useState(() => parseLocationPath(window.location.pathname));
  const [showIntro, setShowIntro] = useState(!initialLocation.buildingId);
  const [showMainIntro, setShowMainIntro] = useState(initialLocation.buildingId === 'main' && !initialLocation.floorId);
  // ゾーンまで指定した URL（/main/0F/pickup）は、フロアの導入を飛ばしてそのゾーンを直接見せる
  const [showFloorIntro, setShowFloorIntro] = useState(!!initialLocation.floorId && !initialLocation.floor0Zone);
  const [curtainPhase, setCurtainPhase] = useState('idle'); // 'idle' | 'split' | 'open'
  const [sixFRoomEntered, setSixFRoomEntered] = useState(false);
  const [doorPhase7, setDoorPhase7] = useState('idle'); // 'idle' | 'split' | 'darken' | 'open'
  const [sevenFRoomEntered, setSevenFRoomEntered] = useState(false);
  const [doorPhase5, setDoorPhase5] = useState('idle'); // 'idle' | 'split' | 'darken' | 'open'
  const [fiveFRoomEntered, setFiveFRoomEntered] = useState(false);
  const [doorPhase4, setDoorPhase4] = useState('idle'); // 'idle' | 'split' | 'darken' | 'open'
  const [fourFRoomEntered, setFourFRoomEntered] = useState(false);
  const [doorPhase3, setDoorPhase3] = useState('idle'); // 'idle' | 'split' | 'darken' | 'open'
  const [threeFRoomEntered, setThreeFRoomEntered] = useState(false);
  const [doorPhase2, setDoorPhase2] = useState('idle'); // 'idle' | 'split' | 'darken' | 'open'
  const [twoFRoomEntered, setTwoFRoomEntered] = useState(false);
  const [showFloorElevator, setShowFloorElevator] = useState(false);
  const [currentBuildingId, setCurrentBuildingId] = useState(initialLocation.buildingId); // null = Map
  const [currentFloorId, setCurrentFloorId] = useState(initialLocation.floorId); // null = Hero View
  const [floor0Zone, setFloor0Zone] = useState(initialLocation.floor0Zone); // 0F で見ているゾーン（null = 本棚ゾーン, 'pickup'）
  // 0F 以外の階に移ったら、次に 0F に来たときは本棚ゾーンから
  const [floor0ZoneFloorId, setFloor0ZoneFloorId] = useState(currentFloorId);
  if (floor0ZoneFloorId !== currentFloorId) {
    setFloor0ZoneFloorId(currentFloorId);
    if (currentFloorId !== '0F') setFloor0Zone(null);
  }
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  // 右上の「大学ルームマップ」ボタンで開閉する移動メニュー（マップへ戻る / 本館フロアガイド / 階層選択）
  const [navMenuOpen, setNavMenuOpen] = useState(false);
  const navMenuRef = useRef(null);
  useEffect(() => {
    if (!navMenuOpen) return;
    // メニューの外を押す・Esc で閉じる
    const handlePointerDown = (e) => {
      if (navMenuRef.current && !navMenuRef.current.contains(e.target)) setNavMenuOpen(false);
    };
    const handleKeyDown = (e) => { if (e.key === 'Escape') setNavMenuOpen(false); };
    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [navMenuOpen]);

  const [isAdminMode, setIsAdminMode] = useState(false);
  // 管理画面はパスワードを入れてから開く（そのタブを閉じるまでは聞き直さない）
  const [showAdminLogin, setShowAdminLogin] = useState(false);
  const toggleAdminMode = () => {
    if (isAdminMode) setIsAdminMode(false);
    else if (getAdminPassword()) setIsAdminMode(true);
    else setShowAdminLogin(true);
  };

  // Transition State
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [transitionType, setTransitionType] = useState('door');
  const [transitionTargetFloor, setTransitionTargetFloor] = useState(null);

  // Data Hook
  const { lectures, addLecture, updateLecture, addWorkshop, updateWorkshop, deleteWorkshop } = useLectures();
  const floor0Books = useFloor0Books();

  // 0Fに来るたびに最新の本一覧を取り直す（他の人がアップロード/削除していても
  // リロードなしで反映されるように、滞在中は一定間隔でも再取得する）
  const refreshFloor0Books = floor0Books.refresh;
  useEffect(() => {
    if (currentFloorId !== '0F') return;
    refreshFloor0Books();
    const interval = setInterval(refreshFloor0Books, 20000);
    return () => clearInterval(interval);
  }, [currentFloorId, refreshFloor0Books]);

  // 6F crossfade: 6F に入った瞬間に 0 リセットし、スクロールで追跡。部屋に入ったら最終状態で固定
  const floor6Progress = useMotionValue(0);
  useEffect(() => {
    if (currentFloorId !== '6F' || showFloorIntro) {
      floor6Progress.set(0);
      return;
    }
    if (sixFRoomEntered) {
      floor6Progress.set(1);
      return;
    }
    floor6Progress.set(0);
    const update = () => {
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      floor6Progress.set(Math.min(1, Math.max(0, window.scrollY / max)));
    };
    window.addEventListener('scroll', update, { passive: true });
    update();
    return () => window.removeEventListener('scroll', update);
  }, [currentFloorId, showFloorIntro, sixFRoomEntered]);

  // 7F crossfade: 7F に入った瞬間に 0 リセットし、スクロールで追跡。部屋に入ったら最終状態で固定
  const floor7Progress = useMotionValue(0);
  useEffect(() => {
    if (currentFloorId !== '7F' || showFloorIntro) {
      floor7Progress.set(0);
      return;
    }
    if (sevenFRoomEntered) {
      floor7Progress.set(1);
      return;
    }
    floor7Progress.set(0);
    const update = () => {
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      floor7Progress.set(Math.min(1, Math.max(0, window.scrollY / max)));
    };
    window.addEventListener('scroll', update, { passive: true });
    update();
    return () => window.removeEventListener('scroll', update);
  }, [currentFloorId, showFloorIntro, sevenFRoomEntered]);

  // 5F crossfade: 5F に入った瞬間に 0 リセットし、スクロールで追跡。部屋に入ったら最終状態で固定
  const floor5Progress = useMotionValue(0);
  useEffect(() => {
    if (currentFloorId !== '5F' || showFloorIntro) {
      floor5Progress.set(0);
      return;
    }
    if (fiveFRoomEntered) {
      floor5Progress.set(1);
      return;
    }
    floor5Progress.set(0);
    const update = () => {
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      floor5Progress.set(Math.min(1, Math.max(0, window.scrollY / max)));
    };
    window.addEventListener('scroll', update, { passive: true });
    update();
    return () => window.removeEventListener('scroll', update);
  }, [currentFloorId, showFloorIntro, fiveFRoomEntered]);

  // 0F: 入った直後は広間。下へスクロールすると、本棚に近づいたところ → アップの本棚 と切り替わる（0 → 1）
  const floor0ShelfProgress = useMotionValue(0);
  useEffect(() => {
    floor0ShelfProgress.set(0);
    if (currentFloorId !== '0F' || showFloorIntro) return;
    const update = () => {
      floor0ShelfProgress.set(Math.min(1, Math.max(0, window.scrollY / Math.max(1, floor0ShelfScrollDistance()))));
    };
    window.addEventListener('scroll', update, { passive: true });
    update();
    return () => window.removeEventListener('scroll', update);
  }, [currentFloorId, showFloorIntro, floor0ShelfProgress]);

  // 4F crossfade: 4F に入った瞬間に 0 リセットし、スクロールで追跡。部屋に入ったら最終状態で固定
  const floor4Progress = useMotionValue(0);
  useEffect(() => {
    if (currentFloorId !== '4F' || showFloorIntro) {
      floor4Progress.set(0);
      return;
    }
    if (fourFRoomEntered) {
      floor4Progress.set(1);
      return;
    }
    floor4Progress.set(0);
    const update = () => {
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      floor4Progress.set(Math.min(1, Math.max(0, window.scrollY / max)));
    };
    window.addEventListener('scroll', update, { passive: true });
    update();
    return () => window.removeEventListener('scroll', update);
  }, [currentFloorId, showFloorIntro, fourFRoomEntered]);

  // 3F crossfade: 3F に入った瞬間に 0 リセットし、スクロールで追跡。部屋に入ったら最終状態で固定
  const floor3Progress = useMotionValue(0);
  useEffect(() => {
    if (currentFloorId !== '3F' || showFloorIntro) {
      floor3Progress.set(0);
      return;
    }
    if (threeFRoomEntered) {
      floor3Progress.set(1);
      return;
    }
    floor3Progress.set(0);
    const update = () => {
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      floor3Progress.set(Math.min(1, Math.max(0, window.scrollY / max)));
    };
    window.addEventListener('scroll', update, { passive: true });
    update();
    return () => window.removeEventListener('scroll', update);
  }, [currentFloorId, showFloorIntro, threeFRoomEntered]);

  // 2F crossfade: 2F に入った瞬間に 0 リセットし、スクロールで追跡。部屋に入ったら最終状態で固定
  const floor2Progress = useMotionValue(0);
  useEffect(() => {
    if (currentFloorId !== '2F' || showFloorIntro) {
      floor2Progress.set(0);
      return;
    }
    if (twoFRoomEntered) {
      floor2Progress.set(1);
      return;
    }
    floor2Progress.set(0);
    const update = () => {
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      floor2Progress.set(Math.min(1, Math.max(0, window.scrollY / max)));
    };
    window.addEventListener('scroll', update, { passive: true });
    update();
    return () => window.removeEventListener('scroll', update);
  }, [currentFloorId, showFloorIntro, twoFRoomEntered]);

  // 7F 部屋の中: 入った直後の背景から、スクロールでじわっと別の背景へクロスフェード
  const room7Progress = useMotionValue(0);
  useEffect(() => {
    if (currentFloorId !== '7F' || !sevenFRoomEntered) {
      room7Progress.set(0);
      return;
    }
    room7Progress.set(0);
    const update = () => {
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      room7Progress.set(Math.min(1, Math.max(0, window.scrollY / max)));
    };
    window.addEventListener('scroll', update, { passive: true });
    update();
    return () => window.removeEventListener('scroll', update);
  }, [currentFloorId, sevenFRoomEntered]);

  // 今いる建物・階を URL に反映する（階を移るたびに履歴が増え、「戻る」で前の階に戻れる）
  // 0F の中でゾーンを切り替えただけのときは履歴を増やさず、URL だけ書き換える
  useEffect(() => {
    const path = buildLocationPath(currentBuildingId, currentFloorId, floor0Zone);
    if (window.location.pathname === path) return;
    const shown = parseLocationPath(window.location.pathname);
    const sameFloor = shown.buildingId === currentBuildingId && shown.floorId === currentFloorId;
    if (sameFloor) window.history.replaceState(null, '', path);
    else window.history.pushState(null, '', path);
  }, [currentBuildingId, currentFloorId, floor0Zone]);

  // ブラウザの「戻る」「進む」で URL が変わったら、その建物・階を表示する
  useEffect(() => {
    const handlePopState = () => {
      const { buildingId, floorId, floor0Zone: zone } = parseLocationPath(window.location.pathname);
      setShowIntro(false);
      setCurrentBuildingId(buildingId);
      setCurrentFloorId(floorId);
      setFloor0Zone(zone);
      setShowMainIntro(false);
      setShowFloorIntro(!!floorId && !zone);
      window.scrollTo(0, 0);
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // showFloorIntro が再度 true になった（＝その階へ改めて入り直した）タイミングで、
  // 幕/扉の状態を確実に初期化する（同じ階を選び直した場合は currentFloorId が変化しないため）
  useEffect(() => {
    if (currentFloorId !== '6F' || showFloorIntro) {
      setCurtainPhase('idle');
      setSixFRoomEntered(false);
    }
    if (currentFloorId !== '7F' || showFloorIntro) {
      setDoorPhase7('idle');
      setSevenFRoomEntered(false);
    }
    if (currentFloorId !== '5F' || showFloorIntro) {
      setDoorPhase5('idle');
      setFiveFRoomEntered(false);
    }
    if (currentFloorId !== '4F' || showFloorIntro) {
      setDoorPhase4('idle');
      setFourFRoomEntered(false);
    }
    if (currentFloorId !== '3F' || showFloorIntro) {
      setDoorPhase3('idle');
      setThreeFRoomEntered(false);
    }
    if (currentFloorId !== '2F' || showFloorIntro) {
      setDoorPhase2('idle');
      setTwoFRoomEntered(false);
    }
  }, [currentFloorId, showFloorIntro]);

  useEffect(() => {
    setShowFloorElevator(false);
  }, [currentFloorId]);

  const handleCurtainOpen = () => {
    setCurtainPhase('split');            // 幕フェードイン
    setTimeout(() => setCurtainPhase('darken'), 950);  // 幕の下を黒に
    setTimeout(() => setCurtainPhase('open'),   1500); // 幕を開く
  };

  const handleDoor7Open = () => {
    setDoorPhase7('split');              // 扉フェードイン
    setTimeout(() => setDoorPhase7('darken'), 950);   // 扉の下を黒に
    setTimeout(() => setDoorPhase7('open'),   1500);  // 扉を開く
  };

  const handleDoor5Open = () => {
    setDoorPhase5('split');              // 扉フェードイン
    setTimeout(() => setDoorPhase5('darken'), 950);   // 扉の下を黒に
    setTimeout(() => setDoorPhase5('open'),   1500);  // 扉を開く
  };

  const handleDoor4Open = () => {
    setDoorPhase4('split');              // 扉フェードイン
    setTimeout(() => setDoorPhase4('darken'), 950);   // 扉の下を黒に
    setTimeout(() => setDoorPhase4('open'),   1500);  // 扉を開く
  };

  const handleDoor3Open = () => {
    setDoorPhase3('split');              // 扉フェードイン
    setTimeout(() => setDoorPhase3('darken'), 950);   // 扉の下を黒に
    setTimeout(() => setDoorPhase3('open'),   1500);  // 扉を開く
  };

  const handleDoor2Open = () => {
    setDoorPhase2('split');              // 扉フェードイン
    setTimeout(() => setDoorPhase2('darken'), 950);   // 扉の下を黒に
    setTimeout(() => setDoorPhase2('open'),   1500);  // 扉を開く
  };

  const floor6BaseOpacity = useTransform(floor6Progress, [0.3, 0.7], [1, 0]);
  const floor6RevealOpacity = useTransform(floor6Progress, [0.3, 0.7], [0, 1]);
  const floor6RevealScale = useTransform(floor6Progress, [0.7, 1.0], [1, 4]);
  const floor6CurtainOpacity = useTransform(floor6Progress, [0.88, 1.0], [0, 1]);
  const floor6NavOpacity = useTransform(floor6Progress, [0, 0.4], [1, 0]);

  // 7F: 屋上 → 図書館 → 扉前 の3枚を順にクロスフェードし、最後にズーム
  const floor7BaseOpacity = useTransform(floor7Progress, [0.1, 0.3], [1, 0]);
  const floor7MidOpacity = useTransform(floor7Progress, [0.1, 0.3, 0.5, 0.7], [0, 1, 1, 0]);
  const floor7RevealOpacity = useTransform(floor7Progress, [0.5, 0.7], [0, 1]);
  const floor7RevealScale = useTransform(floor7Progress, [0.7, 1.0], [1, 1.4]);
  const floor7DoorButtonOpacity = useTransform(floor7Progress, [0.88, 1.0], [0, 1]);
  const floor7NavOpacity = useTransform(floor7Progress, [0, 0.4], [1, 0]);

  // 1枚目をズームアップしてから、2枚目に切り替える（0-50%で3倍、50-90%でじんわり切り替え）
  const room7EntryScale = useTransform(room7Progress, [0, 0.5], [1, 3]);
  const room7EntryOpacity = useTransform(room7Progress, [0.5, 0.9], [1, 0]);
  const room7RevealOpacity = useTransform(room7Progress, [0.5, 0.9], [0, 1]);

  // 0F: 本棚ゾーン(0) ↔ テーブルゾーン(1) の横スクロール位置。背景も同じだけ横に流す
  const floor0ZoneProgress = useMotionValue(0);
  const floor0BgX = useTransform(floor0ZoneProgress, [0, 1], ['0vw', '-100vw']);
  // 広間 → 本棚に近づいたところ → 倍にアップした本棚 の3枚を、スクロールに合わせて順にじわっとクロスフェード。
  // 切り替わりの途中は少しぼかす。重ねた上の画像の不透明度だけを上げていく
  const floor0ShelfNearOpacity = useTransform(floor0ShelfProgress, [0.085, 0.21], [0, 1]);
  // 3枚目（アップの本棚）は Classroom の Floor0ShelfScene が、同じ範囲 [0.79, 0.945] でふわっと出す
  const floor0ShelfBlur = useTransform(
    floor0ShelfProgress,
    [0.085, 0.1475, 0.21, 0.79, 0.8675, 0.945],
    ['blur(0px)', 'blur(4px)', 'blur(0px)', 'blur(0px)', 'blur(6px)', 'blur(0px)'],
  );

  // 5F: 廊下 → 開いた扉越しの部屋 → 扉前 の3枚を順にクロスフェードし、最後にじわっとズーム
  const floor5HallwayOpacity = useTransform(floor5Progress, [0, 0.28], [1, 0]);
  const floor5MidOpacity = useTransform(floor5Progress, [0.18, 0.32, 0.55, 0.68], [0, 1, 1, 0]);
  const floor5RevealOpacity = useTransform(floor5Progress, [0.58, 0.72], [0, 1]);
  const floor5RevealScale = useTransform(floor5Progress, [0.72, 1.0], [1, 2.2]);
  const floor5DoorButtonOpacity = useTransform(floor5Progress, [0.88, 1.0], [0, 1]);
  const floor5NavOpacity = useTransform(floor5Progress, [0, 0.4], [1, 0]);

  // 4F: 廊下 → 扉前（ズーム）の2枚をクロスフェード
  const floor4BaseOpacity = useTransform(floor4Progress, [0.3, 0.7], [1, 0]);
  const floor4RevealOpacity = useTransform(floor4Progress, [0.3, 0.7], [0, 1]);
  const floor4RevealScale = useTransform(floor4Progress, [0.7, 1.0], [1, 2.4]);
  const floor4DoorButtonOpacity = useTransform(floor4Progress, [0.88, 1.0], [0, 1]);
  const floor4NavOpacity = useTransform(floor4Progress, [0, 0.4], [1, 0]);

  // 3F: 廊下 → 扉前（ズーム）の2枚をクロスフェード
  const floor3BaseOpacity = useTransform(floor3Progress, [0.3, 0.7], [1, 0]);
  const floor3RevealOpacity = useTransform(floor3Progress, [0.3, 0.7], [0, 1]);
  const floor3RevealScale = useTransform(floor3Progress, [0.7, 1.0], [1, 2.4]);
  const floor3DoorButtonOpacity = useTransform(floor3Progress, [0.88, 1.0], [0, 1]);
  const floor3NavOpacity = useTransform(floor3Progress, [0, 0.4], [1, 0]);

  // 2F: 廊下 → フロア前（ズーム）の2枚をクロスフェード
  const floor2BaseOpacity = useTransform(floor2Progress, [0.3, 0.7], [1, 0]);
  const floor2RevealOpacity = useTransform(floor2Progress, [0.3, 0.7], [0, 1]);
  const floor2RevealScale = useTransform(floor2Progress, [0.7, 1.0], [1, 2.4]);
  const floor2DoorButtonOpacity = useTransform(floor2Progress, [0.88, 1.0], [0, 1]);
  const floor2NavOpacity = useTransform(floor2Progress, [0, 0.4], [1, 0]);

  // 見えている間だけクリック可能（透明時はクリックを透過）
  const floor6NavPointer = useTransform(floor6Progress, (p) => (p < 0.3 ? 'auto' : 'none'));
  const floor7NavPointer = useTransform(floor7Progress, (p) => (p < 0.3 ? 'auto' : 'none'));
  const floor5NavPointer = useTransform(floor5Progress, (p) => (p < 0.3 ? 'auto' : 'none'));
  const floor4NavPointer = useTransform(floor4Progress, (p) => (p < 0.3 ? 'auto' : 'none'));
  const floor3NavPointer = useTransform(floor3Progress, (p) => (p < 0.3 ? 'auto' : 'none'));
  const floor2NavPointer = useTransform(floor2Progress, (p) => (p < 0.3 ? 'auto' : 'none'));

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 1000);
    return () => clearTimeout(timer);
  }, []);

  // Safe fallback for building data
  const safeBuildings = (Array.isArray(buildings) && buildings.length > 0) ? buildings : [{ id: 'main', name: 'Loading...', floors: [], color: '#fff', description: '' }];
  const activeBuilding = safeBuildings.find(b => b.id === currentBuildingId) || safeBuildings[0];
  const activeFloors = Array.isArray(activeBuilding.floors) ? activeBuilding.floors : [];
  const activeFloor = activeFloors.find(f => f.id === currentFloorId);
  const activeFloorIndex = activeFloors.findIndex(f => f.id === currentFloorId);
  
  // エントランス（null）の場合は「1F」として方向を計算する
  const effectiveCurrentFloorId = currentFloorId || '1F';
  const effectiveActiveFloorIndex = activeFloors.findIndex(f => f.id === effectiveCurrentFloorId);

  // Navigation with Transitions
  const performTransition = (type, updateStateFn) => {
    setTransitionType(type);
    setIsTransitioning(true);

    const isDoor = type === 'door';
    const halfTime = isDoor ? 2000 : 3500; // time to swap DOM (middle of stairs or door animation)
    const fullTime = isDoor ? 2500 : 7000; // total duration of overlay for auto-close

    setTimeout(() => {
      updateStateFn();
      window.scrollTo({ top: 0, behavior: 'instant' });
    }, halfTime);

    // Only auto-close for doors. Stairs wait for user to click button.
    if (isDoor) {
      setTimeout(() => {
        setIsTransitioning(false);
      }, fullTime);
    }
  };

  const handleOverlayComplete = () => {
    setIsTransitioning(false);
  };

  const handleNextFloor = () => {
    if (activeFloorIndex > 0) {
      const targetId = activeFloors[activeFloorIndex - 1].id;
      setTransitionTargetFloor(targetId);
      performTransition('stairs-up', () => {
        setCurrentFloorId(targetId);
        setShowFloorIntro(true);
      });
    }
  };

  const handlePrevFloor = () => {
    if (activeFloorIndex < activeFloors.length - 1) {
      const targetId = activeFloors[activeFloorIndex + 1].id;
      setTransitionTargetFloor(targetId);
      performTransition('stairs-down', () => {
        setCurrentFloorId(targetId);
        setShowFloorIntro(true);
      });
    }
  };

  const handleEnterFloor = () => {
    const defaultEntrance = activeFloors.find(f => f.id === '1F') || activeFloors[activeFloors.length - 1];
    const targetFloorId = defaultEntrance.id;
    setTransitionTargetFloor(targetFloorId);
    performTransition('stairs-up', () => {
      setCurrentFloorId(targetFloorId);
      setShowFloorIntro(true);
    });
  };

  const handleBackToMap = () => {
    performTransition('door', () => {
      setCurrentBuildingId(null);
      setCurrentFloorId(null);
      setShowMainIntro(false);
    });
  };

  // 本館フロアガイド（本館エントランスの案内）を開く
  const handleOpenFloorGuide = () => {
    performTransition('door', () => {
      setCurrentBuildingId('main');
      setCurrentFloorId(null);
      setShowFloorIntro(false);
      setShowMainIntro(true);
      window.scrollTo(0, 0);
    });
  };

  // 階層選択（エレベーター）: PCは右からのパネル、モバイルは全画面メニュー
  const handleOpenElevator = () => {
    if (window.matchMedia('(min-width: 900px)').matches) {
      setShowFloorElevator(true);
    } else {
      setMobileMenuOpen(true);
    }
  };

  const handleEnterBuilding = (buildingId) => {
    performTransition('door', () => {
      setCurrentBuildingId(buildingId);
      if (buildingId === 'main') {
        setShowMainIntro(true);
      }
    });
  };

  if (loading) return <LoadingScreen />;


  const buildingImages = {
    main: lobbyMain,
    annex: lobbyAnnex
  };

  // Images for Transitions
  const transitionImages = {
    'door': imgExterior, // Entering building
    'stairs-up': imgStairsBg,
    'stairs-down': imgStairsBg
  };

  // Background Logic
  const getBgImage = (fid) => {
    if (!fid) return buildingImages[currentBuildingId] || imgExterior;
    const map = {
      '1F': viewLow,
      '2F': view2F,
      '3F': viewMid,
      '4F': view4F,
      '5F': viewHigh,
      '6F': imgFloorBg,
      '7F': viewRoof,
      '0F': imgFloor0Hall,
      'B1': imgFloorBgB1,
    };
    return map[fid] ?? imgFloorBg;
  };

  if (showIntro) {
    const introImages = [imgExterior, viewRoof, imgStairsSky, viewHigh, imgLab];
    return (
      <>
        <IntroSequence
          images={introImages}
          onEnter={() => {
            setShowIntro(false);
            window.scrollTo(0, 0);
          }}
        />
        {/* スクロールで流れる画面の下に「下にスクロールしてください」 */}
        <ScrollHint />
      </>
    );
  }

  return (
    <div className="app-container" style={{ position: 'relative', minHeight: '100vh' }}>

      <TransitionOverlay isVisible={isTransitioning} type={transitionType} images={transitionImages} targetFloorId={transitionTargetFloor} onComplete={handleOverlayComplete} />

      {/* 管理画面のパスワード入力 */}
      {showAdminLogin && (
        <AdminLoginModal
          onSuccess={() => { setShowAdminLogin(false); setIsAdminMode(true); }}
          onClose={() => setShowAdminLogin(false)}
        />
      )}

      {/* Admin Dashboard Overlay */}
      {isAdminMode && (
        <AdminDashboard
          lectures={lectures}
          addLecture={addLecture}
          updateLecture={updateLecture}
          addWorkshop={addWorkshop}
          updateWorkshop={updateWorkshop}
          deleteWorkshop={deleteWorkshop}
          floor0Books={floor0Books}
          onClose={() => setIsAdminMode(false)}
        />
      )}

      {/* 本館の入り口・各階の入り口（スクロールで流れる画面）の下に「下にスクロールしてください」。
          画面が変わったら出し直す（key） */}
      {showMainIntro && currentBuildingId === 'main' ? (
        <ScrollHint key="main-intro" />
      ) : showFloorIntro && activeFloor ? (
        <ScrollHint key={`floor-intro-${activeFloor.id}`} />
      ) : null}

      {/* VIEW CONTENT */}
      {showMainIntro && currentBuildingId === 'main' ? (
        <MainBuildingIntro
          onEnter={() => {
            setShowMainIntro(false);
            window.scrollTo(0, 0);
          }}
          floors={activeFloors}
          onSelectFloor={(floorId) => {
            setTransitionTargetFloor(floorId);
            performTransition('stairs-up', () => {
              setShowMainIntro(false);
              setCurrentFloorId(floorId);
              setShowFloorIntro(true);
            });
          }}
        />
      ) : showFloorIntro && activeFloor && activeFloor.id === '7F' ? (
        <Floor7Intro
          onEnter={() => {
            setShowFloorIntro(false);
            window.scrollTo(0, 0);
          }}
        />
      ) : showFloorIntro && activeFloor && activeFloor.id === '6F' ? (
        <Floor6Intro
          onEnter={() => {
            setShowFloorIntro(false);
            window.scrollTo(0, 0);
          }}
        />
      ) : showFloorIntro && activeFloor && activeFloor.id === '5F' ? (
        <Floor5Intro
          onEnter={() => {
            setShowFloorIntro(false);
            window.scrollTo(0, 0);
          }}
        />
      ) : showFloorIntro && activeFloor && activeFloor.id === '4F' ? (
        <Floor4Intro
          onEnter={() => {
            setShowFloorIntro(false);
            window.scrollTo(0, 0);
          }}
        />
      ) : showFloorIntro && activeFloor && activeFloor.id === '3F' ? (
        <Floor3Intro
          onEnter={() => {
            setShowFloorIntro(false);
            window.scrollTo(0, 0);
          }}
        />
      ) : showFloorIntro && activeFloor && activeFloor.id === '2F' ? (
        <Floor2Intro
          onEnter={() => {
            setShowFloorIntro(false);
            window.scrollTo(0, 0);
          }}
        />
      ) : showFloorIntro && activeFloor ? (
        <FloorIntro
          floor={activeFloor}
          onEnter={() => {
            setShowFloorIntro(false);
            window.scrollTo(0, 0);
          }}
        />
      ) : !currentBuildingId ? (
        /* CAMPUS MAP VIEW */
        <CampusMap onSelectBuilding={handleEnterBuilding} />
      ) : (
        /* BUILDING VIEW (Hero or Floor) */
        <>
          {/* Dynamic Background */}
          <div style={{ position: 'fixed', inset: 0, zIndex: -1, transition: 'all 1s ease' }}>
            {/* 部屋に入ったあとは専用の背景に切り替え */}
            {currentFloorId === '6F' && sixFRoomEntered ? (
              <div style={{
                position: 'absolute', inset: 0,
                backgroundImage: `url(${imgFloor6Room})`,
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                opacity: 1,
              }} />
            ) : currentFloorId === '5F' && fiveFRoomEntered ? (
              <div style={{
                position: 'absolute', inset: 0,
                backgroundImage: `url(${imgFloor5Room})`,
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                opacity: 1,
              }} />
            ) : currentFloorId === '4F' && fourFRoomEntered ? (
              <div style={{
                position: 'absolute', inset: 0,
                backgroundImage: `url(${imgFloor4Room})`,
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                opacity: 1,
              }} />
            ) : currentFloorId === '3F' && threeFRoomEntered ? (
              <div style={{
                position: 'absolute', inset: 0,
                backgroundImage: `url(${imgFloor3Room})`,
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                opacity: 1,
              }} />
            ) : currentFloorId === '2F' && twoFRoomEntered ? (
              <div style={{
                position: 'absolute', inset: 0,
                backgroundImage: `url(${imgFloor2Room})`,
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                opacity: 1,
              }} />
            ) : currentFloorId === '7F' && sevenFRoomEntered ? (
              /* 7F 部屋の中: 入った直後の背景 → スクロールでじわっと別の背景へ */
              <>
                <motion.div style={{
                  position: 'absolute', inset: 0,
                  backgroundImage: `url(${imgFloor7RoomEntry})`,
                  backgroundSize: 'cover',
                  backgroundPosition: 'center',
                  opacity: room7EntryOpacity,
                  scale: room7EntryScale,
                  transformOrigin: '50% 50%',
                }} />
                <motion.div style={{
                  position: 'absolute', inset: 0,
                  backgroundImage: `url(${imgFloor7Room})`,
                  backgroundSize: 'cover',
                  backgroundPosition: 'center',
                  opacity: room7RevealOpacity,
                }} />
              </>
            ) : currentFloorId === '6F' ? (
              /* 6F crossfade: floor_bg2 → floor_6f_reveal */
              <>
                <motion.div style={{
                  position: 'absolute', inset: 0,
                  backgroundImage: `url(${imgFloorBg})`,
                  backgroundSize: 'cover',
                  backgroundPosition: 'center',
                  opacity: floor6BaseOpacity,
                }} />
                <motion.div style={{
                  position: 'absolute', inset: 0,
                  backgroundImage: `url(${imgFloor6Reveal})`,
                  backgroundSize: 'cover',
                  backgroundPosition: 'center',
                  opacity: floor6RevealOpacity,
                  scale: floor6RevealScale,
                  transformOrigin: '50% 42%',
                }} />
              </>
            ) : currentFloorId === '7F' ? (
              /* 7F crossfade: view_roof → floor_7f_reveal_mid → floor_7f_reveal */
              <>
                <motion.div style={{
                  position: 'absolute', inset: 0,
                  backgroundImage: `url(${viewRoof})`,
                  backgroundSize: 'cover',
                  backgroundPosition: 'center',
                  opacity: floor7BaseOpacity,
                }} />
                <motion.div style={{
                  position: 'absolute', inset: 0,
                  backgroundImage: `url(${imgFloor7RevealMid})`,
                  backgroundSize: 'cover',
                  backgroundPosition: 'center',
                  opacity: floor7MidOpacity,
                }} />
                <motion.div style={{
                  position: 'absolute', inset: 0,
                  backgroundImage: `url(${imgFloor7Reveal})`,
                  backgroundSize: 'cover',
                  backgroundPosition: 'center',
                  opacity: floor7RevealOpacity,
                  scale: floor7RevealScale,
                  transformOrigin: '50% 90%',
                }} />
              </>
            ) : currentFloorId === '5F' ? (
              /* 5F crossfade: 廊下 → 開いた扉越しの部屋 → 扉前（ズーム） */
              <>
                <motion.div style={{
                  position: 'absolute', inset: 0,
                  backgroundImage: `url(${imgFloor5Hallway})`,
                  backgroundSize: 'cover',
                  backgroundPosition: 'center',
                  opacity: floor5HallwayOpacity,
                }} />
                <motion.div style={{
                  position: 'absolute', inset: 0,
                  backgroundImage: `url(${imgFloor5RevealMid})`,
                  backgroundSize: 'cover',
                  backgroundPosition: 'center',
                  opacity: floor5MidOpacity,
                }} />
                <motion.div style={{
                  position: 'absolute', inset: 0,
                  backgroundImage: `url(${imgFloor5Reveal})`,
                  backgroundSize: 'cover',
                  backgroundPosition: 'center',
                  opacity: floor5RevealOpacity,
                  scale: floor5RevealScale,
                  transformOrigin: '50% 55%',
                }} />
              </>
            ) : currentFloorId === '4F' ? (
              /* 4F crossfade: 廊下 → 扉前（ズーム） */
              <>
                <motion.div style={{
                  position: 'absolute', inset: 0,
                  backgroundImage: `url(${imgFloor4Hallway})`,
                  backgroundSize: 'cover',
                  backgroundPosition: 'center',
                  opacity: floor4BaseOpacity,
                }} />
                <motion.div style={{
                  position: 'absolute', inset: 0,
                  backgroundImage: `url(${imgFloor4Reveal})`,
                  backgroundSize: 'cover',
                  backgroundPosition: 'center',
                  opacity: floor4RevealOpacity,
                  scale: floor4RevealScale,
                  transformOrigin: '50% 40%',
                }} />
              </>
            ) : currentFloorId === '3F' ? (
              /* 3F crossfade: 廊下 → 扉前（ズーム） */
              <>
                <motion.div style={{
                  position: 'absolute', inset: 0,
                  backgroundImage: `url(${imgFloor3Hallway})`,
                  backgroundSize: 'cover',
                  backgroundPosition: 'center',
                  opacity: floor3BaseOpacity,
                }} />
                <motion.div style={{
                  position: 'absolute', inset: 0,
                  backgroundImage: `url(${imgFloor3Reveal})`,
                  backgroundSize: 'cover',
                  backgroundPosition: 'center',
                  opacity: floor3RevealOpacity,
                  scale: floor3RevealScale,
                  transformOrigin: '50% 40%',
                }} />
              </>
            ) : currentFloorId === '2F' ? (
              /* 2F crossfade: 廊下 → フロア前（ズーム） */
              <>
                <motion.div style={{
                  position: 'absolute', inset: 0,
                  backgroundImage: `url(${imgFloor2Hallway})`,
                  backgroundSize: 'cover',
                  backgroundPosition: 'center',
                  opacity: floor2BaseOpacity,
                }} />
                <motion.div style={{
                  position: 'absolute', inset: 0,
                  backgroundImage: `url(${imgFloor2Reveal})`,
                  backgroundSize: 'cover',
                  backgroundPosition: 'center',
                  opacity: floor2RevealOpacity,
                  scale: floor2RevealScale,
                  transformOrigin: '50% 40%',
                }} />
              </>
            ) : currentFloorId === '0F' ? (
              /* 0F: 本棚ゾーンとテーブルゾーンの背景を横に並べ、横スクロールに合わせて流す。
                 本棚ゾーンの背景は、下へスクロールすると 広間 → 本棚に近づいたところ → 倍にアップした本棚 と切り替わる */
              <div style={{ position: 'absolute', inset: 0, overflow: 'hidden' }}>
                <motion.div style={{ position: 'absolute', top: 0, bottom: 0, left: 0, width: '200vw', display: 'flex', x: floor0BgX }}>
                  {/* 本棚ゾーン: 広間 → 本棚に近づいたところ → 倍にアップした本棚 */}
                  <motion.div style={{ position: 'relative', width: '100vw', height: '100%', overflow: 'hidden', filter: floor0ShelfBlur }}>
                    <div style={{
                      position: 'absolute', inset: 0, backgroundImage: `url(${imgFloor0Hall})`, backgroundSize: 'cover', backgroundPosition: 'center',
                    }} />
                    <motion.div style={{
                      position: 'absolute', inset: 0, backgroundImage: `url(${imgFloor0ShelfNear})`, backgroundSize: 'cover', backgroundPosition: 'center',
                      opacity: floor0ShelfNearOpacity,
                    }} />
                    {/* 最後の「アップの本棚」は、本を棚板に並べてカメラで動かすので Classroom の Floor0ShelfScene が出す */}
                  </motion.div>
                  {/* テーブルゾーン */}
                  <div style={{ width: '100vw', height: '100%', backgroundImage: `url(${imgFloor0Table})`, backgroundSize: 'cover', backgroundPosition: 'center' }} />
                </motion.div>
              </div>
            ) : (
              <div style={{
                position: 'absolute', inset: 0,
                backgroundImage: `url(${getBgImage(currentFloorId)})`,
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                // 0F・B1 は靄をかけず、背景画像をそのまま見せる
                opacity: (currentFloorId === '0F' || currentFloorId === 'B1') ? 1 : 0.6,
                filter: 'blur(0px)',
                transition: 'background-image 1s ease-in-out'
              }} />
            )}
            <div style={{
              position: 'absolute', inset: 0,
              background: activeFloor ? activeFloor.bgCurrent : 'radial-gradient(circle at 50% 50%, rgba(11,16,36,0.5), #0b1024)',
              mixBlendMode: 'overlay',
              opacity: (currentFloorId === '7F' || currentFloorId === '6F' || currentFloorId === '5F' || currentFloorId === '4F' || currentFloorId === '3F' || currentFloorId === '2F' || currentFloorId === '0F' || currentFloorId === 'B1') ? 0 : 1,
              transition: 'background 1s ease'
            }} />
            <div style={{
              position: 'absolute', inset: 0,
              backgroundImage: `url(${imgStairsSky})`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
              opacity: (currentFloorId === '6F' || currentFloorId === '7F' || currentFloorId === '5F' || currentFloorId === '4F' || currentFloorId === '3F' || currentFloorId === '2F' || currentFloorId === '0F' || currentFloorId === 'B1') ? 0 : currentFloorId ? 0.1 : 0.05,
              mixBlendMode: 'screen',
              pointerEvents: 'none'
            }} />
          </div>

          {/* 6F カーテン演出 */}
          {currentFloorId === '6F' && (
            <>
              {/* Phase 0: ボタンのみ（スクロール底で表示） */}
              {curtainPhase === 'idle' && (
                <motion.div style={{
                  position: 'fixed', inset: 0,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  opacity: floor6CurtainOpacity,
                  zIndex: 16,
                  pointerEvents: 'none',
                }}>
                  <motion.button
                    style={{
                      pointerEvents: 'auto',
                      padding: '16px 48px',
                      borderRadius: '40px',
                      // 白い扉など明るい写真の上でも読めるよう、うっすら暗い地に白い字
                      background: 'rgba(40,30,20,0.4)',
                      color: '#fff',
                      border: '1px solid rgba(255,255,255,0.5)',
                      textShadow: '0 1px 4px rgba(0,0,0,0.5)',
                      fontSize: '1.1rem',
                      fontFamily: 'var(--font-jp)',
                      letterSpacing: '0.2em',
                      cursor: 'pointer',
                      backdropFilter: 'blur(16px)',
                      WebkitBackdropFilter: 'blur(16px)',
                      boxShadow: '0 4px 24px rgba(0,0,0,0.2)',
                    }}
                    whileHover={{ scale: 1.05, background: 'rgba(40,30,20,0.55)' }}
                    whileTap={{ scale: 0.97 }}
                    onClick={handleCurtainOpen}
                  >
                    幕を開ける
                  </motion.button>
                </motion.div>
              )}

              {/* Phase 1-3: 幕フェードイン → 黒 → 開く */}
              {curtainPhase !== 'idle' && (
                <>
                  {/* 幕の下の黒背景（部屋に入ったらフェードアウトして中身を見せる） */}
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: sixFRoomEntered ? 0 : (curtainPhase === 'darken' || curtainPhase === 'open' ? 1 : 0) }}
                    transition={{ duration: sixFRoomEntered ? 0.8 : 0.5 }}
                    style={{ position: 'fixed', inset: 0, background: '#000', zIndex: 29, pointerEvents: sixFRoomEntered ? 'none' : 'auto' }}
                  />
                  {/* 左幕 */}
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{
                      opacity: 1,
                      x: curtainPhase === 'open' ? '-100%' : '0%',
                    }}
                    transition={{
                      opacity: { duration: 0.8 },
                      x: { duration: 2.2, ease: [0.33, 0.0, 0.2, 1.0] },
                    }}
                    style={{
                      position: 'fixed', top: 0, left: 0,
                      width: '50vw', height: '100vh',
                      backgroundImage: `url(${imgCurtainLeft})`,
                      backgroundSize: 'cover',
                      backgroundPosition: 'right center',
                      zIndex: 30,
                    }}
                  />
                  {/* 右幕 */}
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{
                      opacity: 1,
                      x: curtainPhase === 'open' ? '100%' : '0%',
                    }}
                    transition={{
                      opacity: { duration: 0.8 },
                      x: { duration: 2.2, ease: [0.33, 0.0, 0.2, 1.0] },
                    }}
                    style={{
                      position: 'fixed', top: 0, right: 0,
                      width: '50vw', height: '100vh',
                      backgroundImage: `url(${imgCurtainRight})`,
                      backgroundSize: 'cover',
                      backgroundPosition: 'left center',
                      zIndex: 30,
                    }}
                  />
                </>
              )}

              {/* Phase 3: 幕が開いた後、部屋に入るボタンの前にフロア紹介文を表示 */}
              {curtainPhase === 'open' && !sixFRoomEntered && (
                <>
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.6, delay: 2.2 }}
                    className="floor-door-text"
                    style={{
                      position: 'fixed', top: '6vh', left: '5vw', right: '5vw', bottom: '22vh', zIndex: 31, // スマホでは右上のボタンと重ならないよう下げる（index.css の .floor-door-text）
                      overflowY: 'auto',
                      display: 'flex', justifyContent: 'center',
                    }}
                  >
                    <div style={{
                      maxWidth: '700px', width: '100%',
                      margin: 'auto 0',
                      color: 'white',
                      fontFamily: 'var(--font-mincho)',
                      lineHeight: 2.6,
                      textAlign: 'center',
                      fontSize: 'clamp(0.66rem, 3.3vw, 1rem)',
                      wordBreak: 'keep-all',
                      overflowWrap: 'break-word',
                      textShadow: '0 2px 8px rgba(0,0,0,0.8)',
                    }}>
                      {/* Word原稿（プロセス6.docx）に合わせた体裁: 明朝体・改行位置・キーワードの拡大 */}
                      <h3 style={{ margin: '0 0 2.6em', fontSize: 'inherit', fontWeight: 'bold', color: 'var(--floor-6)' }}>
                        人が育ち、組織が育ち、未来が育つ。
                      </h3>
                      <p style={{ margin: '0 0 2.6em' }}>
                        ようこそ、マインドデザイン研究所が体系化した<br />
                        <WordEm>「心の階層」</WordEm>、第6フロアへ。
                      </p>
                      <p style={{ margin: '0 0 2.6em' }}>
                        ここまでのプロセスでは、自分自身を整え、<br />
                        周囲へ良い影響を与える力を育んできました。
                      </p>
                      <p style={{ margin: '0 0 2.6em' }}>
                        しかし、この「プロセス6」では、その影響力をさらに広げ、<br />
                        <WordEm>"未来へ残す価値"</WordEm>という新たな視点を育てていきます。
                      </p>
                      <p style={{ margin: '0 0 2.6em' }}>
                        この講義では、以下の3つのステップで、<br />
                        未来を創造する<WordEm>リーダーシップ</WordEm>を身につけます。
                      </p>
                      <p style={{ margin: '0 0 2.6em' }}>
                        1. 「成果」ではなく「未来」を設計する
                      </p>
                      <p style={{ margin: '0 0 2.6em' }}>
                        成果は、その瞬間で終わります。<br />
                        しかし理念や文化は、人から人へ受け継がれ、<br />
                        <WordEm>時代</WordEm>を超えて生き続けます。<br />
                        目の前の結果だけを追いかけるのではなく、<br />
                        「この選択は<WordEm>未来</WordEm>に何を残すのか。」<br />
                        そんな時間軸で物事を捉えることで、<br />
                        リーダーとしての<WordEm>視座</WordEm>は飛躍的に高まります。
                      </p>
                      <p style={{ margin: '0 0 2.6em' }}>
                        2. 人を動かすのではなく、人が育つ環境を創る
                      </p>
                      <p style={{ margin: '0 0 2.6em' }}>
                        優れたリーダーは、人を管理しません。<br />
                        人が自ら考え、自ら成長し、自ら挑戦したくなる環境を設計します。<br />
                        一人の能力で組織を動かす<WordEm>時代</WordEm>から、<br />
                        一人ひとりの<WordEm>可能性</WordEm>が自然に開花する組織へ。<br />
                        あなた自身が<WordEm>「人を育てる存在」</WordEm>へと進化していきます。
                      </p>
                      <p style={{ margin: '0 0 2.6em' }}>
                        3. 未来へ受け継がれる価値を創造する
                      </p>
                      <p style={{ margin: '0 0 2.6em' }}>
                        <WordEm>人生</WordEm>は、自分一人で完結するものではありません。<br />
                        あなたの想いは、仲間へ。<br />
                        仲間の想いは、組織へ。<br />
                        組織の価値は、<WordEm>社会</WordEm>へ。<br />
                        そして<WordEm>未来</WordEm>へ。
                      </p>
                      <p style={{ margin: '0 0 2.6em' }}>
                        プロセス6では、自分の人生を超えて続いていく<br />
                        「価値の循環」を設計し、<br />
                        <WordEm>持続可能な組織と社会</WordEm>を創造するマインドを育てていきます。
                      </p>
                      <p style={{ margin: '0 0 2.6em' }}>
                        あなたが今日つくる<WordEm>"在り方"</WordEm>が、未来の誰かの希望になる。<br />
                        組織を育て、人を育て、文化を育てる。
                      </p>
                      <p style={{ margin: 0 }}>
                        その循環を生み出すことこそ、<WordEm>真のリーダーシップ</WordEm>です。<br />
                        未来へと受け継がれる価値を<WordEm>創造</WordEm>する、<br />
                        マインドプロセス6の扉を開きましょう。
                      </p>
                    </div>
                  </motion.div>

                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, delay: 2.2 }}
                    style={{
                      position: 'fixed', bottom: '10vh', left: 0, right: 0,
                      display: 'flex', justifyContent: 'center', zIndex: 31,
                    }}
                  >
                    <motion.button
                      style={{
                        padding: '16px 48px',
                        borderRadius: '40px',
                        background: 'rgba(255,255,255,0.12)',
                        color: '#fff',
                        border: '1px solid rgba(255,255,255,0.35)',
                        fontSize: '1.1rem',
                        fontWeight: 'bold',
                        fontFamily: 'var(--font-jp)',
                        letterSpacing: '0.1em',
                        cursor: 'pointer',
                        backdropFilter: 'blur(10px)',
                        boxShadow: '0 4px 24px rgba(0,0,0,0.2)',
                      }}
                      whileHover={{ scale: 1.05, boxShadow: '0 0 20px rgba(255,255,255,0.3)' }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => {
                        window.scrollTo({ top: 0, behavior: 'instant' });
                        setSixFRoomEntered(true);
                      }}
                    >
                      部屋に入る
                    </motion.button>
                  </motion.div>
                </>
              )}
            </>
          )}

          {/* 7F 本棚ドア演出 */}
          {currentFloorId === '7F' && (
            <>
              {/* Phase 0: ボタンのみ（スクロール底で表示） */}
              {doorPhase7 === 'idle' && (
                <motion.div style={{
                  position: 'fixed', inset: 0,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  opacity: floor7DoorButtonOpacity,
                  zIndex: 16,
                  pointerEvents: 'none',
                }}>
                  <motion.button
                    style={{
                      pointerEvents: 'auto',
                      padding: '16px 48px',
                      borderRadius: '40px',
                      // 白い扉など明るい写真の上でも読めるよう、うっすら暗い地に白い字
                      background: 'rgba(40,30,20,0.4)',
                      color: '#fff',
                      border: '1px solid rgba(255,255,255,0.5)',
                      textShadow: '0 1px 4px rgba(0,0,0,0.5)',
                      fontSize: '1.1rem',
                      fontFamily: 'var(--font-jp)',
                      letterSpacing: '0.2em',
                      cursor: 'pointer',
                      backdropFilter: 'blur(16px)',
                      WebkitBackdropFilter: 'blur(16px)',
                      boxShadow: '0 4px 24px rgba(0,0,0,0.2)',
                    }}
                    whileHover={{ scale: 1.05, background: 'rgba(40,30,20,0.55)' }}
                    whileTap={{ scale: 0.97 }}
                    onClick={handleDoor7Open}
                  >
                    扉を開ける
                  </motion.button>
                </motion.div>
              )}

              {/* Phase 1-3: 扉フェードイン → 黒 → 開く */}
              {doorPhase7 !== 'idle' && (
                <>
                  {/* 扉の下の黒背景（部屋に入ったらフェードアウトして中身を見せる） */}
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: sevenFRoomEntered ? 0 : (doorPhase7 === 'darken' || doorPhase7 === 'open' ? 1 : 0) }}
                    transition={{ duration: sevenFRoomEntered ? 0.8 : 0.5 }}
                    style={{ position: 'fixed', inset: 0, background: '#000', zIndex: 29, pointerEvents: sevenFRoomEntered ? 'none' : 'auto' }}
                  />
                  {/* 左ドア（本棚） */}
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{
                      opacity: 1,
                      x: doorPhase7 === 'open' ? '-100%' : '0%',
                    }}
                    transition={{
                      opacity: { duration: 0.8 },
                      x: { duration: 2.2, ease: [0.33, 0.0, 0.2, 1.0] },
                    }}
                    style={{
                      position: 'fixed', top: 0, left: 0,
                      width: '50vw', height: '100vh',
                      backgroundImage: `url(${imgDoor7Left})`,
                      backgroundSize: 'cover',
                      backgroundPosition: 'right center',
                      zIndex: 30,
                    }}
                  />
                  {/* 右ドア（本棚） */}
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{
                      opacity: 1,
                      x: doorPhase7 === 'open' ? '100%' : '0%',
                    }}
                    transition={{
                      opacity: { duration: 0.8 },
                      x: { duration: 2.2, ease: [0.33, 0.0, 0.2, 1.0] },
                    }}
                    style={{
                      position: 'fixed', top: 0, right: 0,
                      width: '50vw', height: '100vh',
                      backgroundImage: `url(${imgDoor7Right})`,
                      backgroundSize: 'cover',
                      backgroundPosition: 'left center',
                      zIndex: 30,
                    }}
                  />
                </>
              )}

              {/* Phase 3: 扉が開いた後、部屋に入るボタンの前にフロア紹介文を表示 */}
              {doorPhase7 === 'open' && !sevenFRoomEntered && (
                <>
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.6, delay: 2.2 }}
                    className="floor-door-text"
                    style={{
                      position: 'fixed', top: '6vh', left: '5vw', right: '5vw', bottom: '22vh', zIndex: 31, // スマホでは右上のボタンと重ならないよう下げる（index.css の .floor-door-text）
                      overflowY: 'auto',
                      display: 'flex', justifyContent: 'center',
                    }}
                  >
                    <div style={{
                      maxWidth: '700px', width: '100%',
                      margin: 'auto 0',
                      color: 'white',
                      fontFamily: 'var(--font-mincho)',
                      lineHeight: 3.5,
                      textAlign: 'left',
                      fontSize: 'clamp(0.66rem, 3.3vw, 1rem)',
                      wordBreak: 'keep-all',
                      overflowWrap: 'break-word',
                      textShadow: '0 2px 8px rgba(0,0,0,0.8)',
                    }}>
                      {/* Word原稿（プロセス7.docx）に合わせた体裁: 明朝体・キーワードの拡大。7階は行間を広め（3.5）、「、」ごとに改行、左詰め */}
                      <h3 style={{ margin: '0 0 2.6em', fontSize: 'inherit', fontWeight: 'bold', color: 'var(--floor-7)' }}>
                        潜在意識を最大化し、<br />
                        地球規模の「価値」を創出する
                      </h3>
                      <p style={{ margin: '0 0 2.6em' }}>
                        ようこそ、<br />
                        マインドデザイン研究所が体系化した<br />
                        <WordEm>「心の階層」</WordEm>のゴール、<br />
                        第7フロアへ。
                      </p>
                      <p style={{ margin: '0 0 2.6em' }}>
                        これまでのプロセスでは、<br />
                        自分の<WordEm>マインド</WordEm>を整え、<br />
                        周囲に影響を与える「技術」を磨いてきました。
                      </p>
                      <p style={{ margin: '0 0 2.6em' }}>
                        しかし、<br />
                        この最高階層である<WordEm>「プロセス7」</WordEm>では、<br />
                        これまでの常識を一度手放していただきます。
                      </p>
                      <p style={{ margin: '0 0 2.6em' }}>
                        この講義では、<br />
                        以下の3つのステップで<br />
                        <WordEm>「心の在り方」</WordEm>を書き換えていきます。
                      </p>
                      <p style={{ margin: '0 0 2.6em', fontSize: '1.26em' }}>
                        1. 「心の視座」を宇宙の高さまで引き上げる
                      </p>
                      <p style={{ margin: '0 0 2.6em' }}>
                        日常の忙しさやストレスという<WordEm>「重力」</WordEm>から離れ、<br />
                        もっとも<WordEm>高い視点</WordEm>から自分を俯瞰（ふかん）してみましょう。<br />
                        時間軸を広げ、<br />
                        宇宙のような<WordEm>大きな視座</WordEm>を持つことで、<br />
                        目先の不安は消え、<br />
                        あなたがこの世に存在する<WordEm>「真の理由」</WordEm>が見えてきます。
                      </p>
                      <p style={{ margin: '0 0 2.6em', fontSize: '1.26em' }}>
                        2. 究極の自分軸「在（Being）」を体得する
                      </p>
                      <p style={{ margin: '0 0 2.6em' }}>
                        「<WordEm>何か</WordEm>をしなければ（Doing）」という執着を捨て、<br />
                        ただ「自分として<WordEm>在る</WordEm>（Being）」ことに集中します。<br />
                        「何もない＝無」の状態は、<br />
                        実はあらゆる可能性が詰まった<br />
                        「満たされている」状態です。<br />
                        言葉や論理を超えた<WordEm>「感じる世界」</WordEm>の感度を高めることで、<br />
                        しなやかで揺るぎない自分軸が完成します。
                      </p>
                      <p style={{ margin: '0 0 2.6em', fontSize: '1.26em' }}>
                        3. 「共生」によるサステナブルな繁栄
                      </p>
                      <p style={{ margin: '0 0 2.6em' }}>
                        一人のリーダーがこの<WordEm>高い視座</WordEm>に立つことは、<br />
                        社会に計り知れない<WordEm>価値</WordEm>をもたらします。<br />
                        「自分のため」という枠を超え、<br />
                        「企業が繁栄することで、<br />
                        国が栄え、<br />
                        世界、<br />
                        そして地球全体が良くなる」<br />
                        という循環（共生）を、<br />
                        <WordEm>透明な設計図</WordEm>として描き出します。
                      </p>
                      <p style={{ margin: '0 0 2.6em' }}>
                        あなたの<WordEm>心の変革</WordEm>が、<br />
                        地球の未来を創り出す。
                      </p>
                      <p style={{ margin: 0 }}>
                        人類の可能性を解き放つ、<br />
                        究極の<WordEm>メンタルトレーニング</WordEm>を始めましょう。
                      </p>
                    </div>
                  </motion.div>

                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, delay: 2.2 }}
                    style={{
                      position: 'fixed', bottom: '10vh', left: 0, right: 0,
                      display: 'flex', justifyContent: 'center', zIndex: 31,
                    }}
                  >
                    <motion.button
                      style={{
                        padding: '16px 48px',
                        borderRadius: '40px',
                        background: 'rgba(255,255,255,0.12)',
                        color: '#fff',
                        border: '1px solid rgba(255,255,255,0.35)',
                        fontSize: '1.1rem',
                        fontWeight: 'bold',
                        fontFamily: 'var(--font-jp)',
                        letterSpacing: '0.1em',
                        cursor: 'pointer',
                        backdropFilter: 'blur(10px)',
                        boxShadow: '0 4px 24px rgba(0,0,0,0.2)',
                      }}
                      whileHover={{ scale: 1.05, boxShadow: '0 0 20px rgba(255,255,255,0.3)' }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => {
                        window.scrollTo({ top: 0, behavior: 'instant' });
                        setSevenFRoomEntered(true);
                      }}
                    >
                      部屋に入る
                    </motion.button>
                  </motion.div>
                </>
              )}
            </>
          )}

          {/* 5F 扉演出 */}
          {currentFloorId === '5F' && (
            <>
              {/* Phase 0: ボタンのみ（スクロール底で表示） */}
              {doorPhase5 === 'idle' && (
                <motion.div style={{
                  position: 'fixed', inset: 0,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  opacity: floor5DoorButtonOpacity,
                  zIndex: 16,
                  pointerEvents: 'none',
                }}>
                  <motion.button
                    style={{
                      pointerEvents: 'auto',
                      padding: '16px 48px',
                      borderRadius: '40px',
                      // 白い扉など明るい写真の上でも読めるよう、うっすら暗い地に白い字
                      background: 'rgba(40,30,20,0.4)',
                      color: '#fff',
                      border: '1px solid rgba(255,255,255,0.5)',
                      textShadow: '0 1px 4px rgba(0,0,0,0.5)',
                      fontSize: '1.1rem',
                      fontFamily: 'var(--font-jp)',
                      letterSpacing: '0.2em',
                      cursor: 'pointer',
                      backdropFilter: 'blur(16px)',
                      WebkitBackdropFilter: 'blur(16px)',
                      boxShadow: '0 4px 24px rgba(0,0,0,0.2)',
                    }}
                    whileHover={{ scale: 1.05, background: 'rgba(40,30,20,0.55)' }}
                    whileTap={{ scale: 0.97 }}
                    onClick={handleDoor5Open}
                  >
                    扉を開ける
                  </motion.button>
                </motion.div>
              )}

              {/* Phase 1-3: 扉フェードイン → 黒 → 開く */}
              {doorPhase5 !== 'idle' && (
                <>
                  {/* 扉の下の黒背景（部屋に入ったらフェードアウトして中身を見せる） */}
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: fiveFRoomEntered ? 0 : (doorPhase5 === 'darken' || doorPhase5 === 'open' ? 1 : 0) }}
                    transition={{ duration: fiveFRoomEntered ? 0.8 : 0.5 }}
                    style={{ position: 'fixed', inset: 0, background: '#000', zIndex: 29, pointerEvents: fiveFRoomEntered ? 'none' : 'auto' }}
                  />
                  {/* 左扉 */}
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{
                      opacity: 1,
                      x: doorPhase5 === 'open' ? '-100%' : '0%',
                    }}
                    transition={{
                      opacity: { duration: 0.8 },
                      x: { duration: 2.2, ease: [0.33, 0.0, 0.2, 1.0] },
                    }}
                    style={{
                      position: 'fixed', top: 0, left: 0,
                      width: '50vw', height: '100vh',
                      backgroundImage: `url(${imgDoor5Left})`,
                      backgroundSize: 'cover',
                      backgroundPosition: 'right center',
                      zIndex: 30,
                    }}
                  />
                  {/* 右扉 */}
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{
                      opacity: 1,
                      x: doorPhase5 === 'open' ? '100%' : '0%',
                    }}
                    transition={{
                      opacity: { duration: 0.8 },
                      x: { duration: 2.2, ease: [0.33, 0.0, 0.2, 1.0] },
                    }}
                    style={{
                      position: 'fixed', top: 0, right: 0,
                      width: '50vw', height: '100vh',
                      backgroundImage: `url(${imgDoor5Right})`,
                      backgroundSize: 'cover',
                      backgroundPosition: 'left center',
                      zIndex: 30,
                    }}
                  />
                </>
              )}

              {/* Phase 3: 扉が開いた後、部屋に入るボタンの前にフロア紹介文を表示 */}
              {doorPhase5 === 'open' && !fiveFRoomEntered && (
                <>
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.6, delay: 2.2 }}
                    className="floor-door-text"
                    style={{
                      position: 'fixed', top: '6vh', left: '5vw', right: '5vw', bottom: '22vh', zIndex: 31, // スマホでは右上のボタンと重ならないよう下げる（index.css の .floor-door-text）
                      overflowY: 'auto',
                      display: 'flex', justifyContent: 'center',
                    }}
                  >
                    <div style={{
                      maxWidth: '700px', width: '100%',
                      margin: 'auto 0',
                      color: 'white',
                      fontFamily: 'var(--font-mincho)',
                      lineHeight: 2.6,
                      textAlign: 'center',
                      fontSize: 'clamp(0.66rem, 3.3vw, 1rem)',
                      wordBreak: 'keep-all',
                      overflowWrap: 'break-word',
                      textShadow: '0 2px 8px rgba(0,0,0,0.8)',
                    }}>
                      {/* Word原稿（プロセス5.docx）に合わせた体裁: 明朝体・改行位置・キーワードの拡大 */}
                      <h3 style={{ margin: '0 0 2.6em', fontSize: 'inherit', fontWeight: 'bold', color: 'var(--floor-5)' }}>
                        「人との間」に、新しい価値が生まれる。
                      </h3>
                      <p style={{ margin: '0 0 2.6em' }}>
                        ようこそ、マインドデザイン研究所が体系化した<br />
                        <WordEm>「心の階層」</WordEm>、第5フロアへ。
                      </p>
                      <p style={{ margin: '0 0 2.6em' }}>
                        ここまでのプロセスでは、自分自身と向き合い、<br />
                        心を整え、揺るぎない自分軸を育ててきました。
                      </p>
                      <p style={{ margin: '0 0 2.6em' }}>
                        しかし、本当の<WordEm>マインド</WordEm>の力は、<br />
                        一人の中で完結するものではありません。
                      </p>
                      <p style={{ margin: '0 0 2.6em' }}>
                        この「プロセス5」では、<br />
                        人と人との間に流れるエネルギーに着目し、<br />
                        互いの可能性を引き出し合いながら、<br />
                        <WordEm>新しい価値</WordEm>を共に創り出す力を育んでいきます。<br />
                        この講義では、以下の3つのステップで、<WordEm>「共創する心」</WordEm>を育てていきます。
                      </p>
                      <p style={{ margin: '0 0 2.6em' }}>
                        1. 相手を変えるのではなく、相手の可能性を信じる
                      </p>
                      <p style={{ margin: '0 0 2.6em' }}>
                        人は、変えられることで<WordEm>成長</WordEm>するのではありません。<br />
                        信じられることで、自ら変わり始めます。<br />
                        相手を評価するのではなく、<br />
                        「この人には、まだ見えていない可能性がある。」<br />
                        そんな視点で人を見ること。<br />
                        その眼差しが、人の<WordEm>潜在能力</WordEm>を引き出していきます。
                      </p>
                      <p style={{ margin: '0 0 2.6em' }}>
                        2. 「競争」から「共創」へ
                      </p>
                      <p style={{ margin: '0 0 2.6em' }}>
                        競争は、勝者と敗者を生みます。<br />
                        <WordEm>共創</WordEm>は、全員の価値を高めます。<br />
                        一人で答えを出すのではなく、<br />
                        異なる価値観や経験を重ね合わせることで、<br />
                        一人では辿り着けなかった<WordEm>未来</WordEm>が生まれていきます。<br />
                        人とつながることは、可能性を広げること。<br />
                        共創とは、<WordEm>未来</WordEm>を創る最も大きなエネルギーなのです。
                      </p>
                      <p style={{ margin: '0 0 2.6em' }}>
                        3. チームの力を最大化する
                      </p>
                      <p style={{ margin: '0 0 2.6em' }}>
                        本当に強い組織とは、優秀な人が集まる組織ではありません。<br />
                        一人ひとりの違いが尊重され、それぞれの個性が活かされる組織です。<br />
                        互いを認め、互いに高め合い、互いの成長を喜び合う。<br />
                        その循環が生まれたとき、チームは<WordEm>想像を超える力</WordEm>を発揮します。
                      </p>
                      <p style={{ margin: '0 0 2.6em' }}>
                        あなたの心が変わることで、人との関係が変わる。<br />
                        人との関係が変わることで、組織が変わる。<br />
                        組織が変わることで、<WordEm>社会</WordEm>が変わる。<br />
                        すべての変化は、「人とのつながり」から始まります。
                      </p>
                      <p style={{ margin: '0 0 2.6em' }}>
                        共に学び、共に育ち、共に<WordEm>未来</WordEm>を創る。
                      </p>
                      <p style={{ margin: 0 }}>
                        マインドプロセス5は、あなたを<WordEm>"共創するリーダー"</WordEm>へと導く、新たな扉です。
                      </p>
                    </div>
                  </motion.div>

                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, delay: 2.2 }}
                    style={{
                      position: 'fixed', bottom: '10vh', left: 0, right: 0,
                      display: 'flex', justifyContent: 'center', zIndex: 31,
                    }}
                  >
                    <motion.button
                      style={{
                        padding: '16px 48px',
                        borderRadius: '40px',
                        background: 'rgba(255,255,255,0.12)',
                        color: '#fff',
                        border: '1px solid rgba(255,255,255,0.35)',
                        fontSize: '1.1rem',
                        fontWeight: 'bold',
                        fontFamily: 'var(--font-jp)',
                        letterSpacing: '0.1em',
                        cursor: 'pointer',
                        backdropFilter: 'blur(10px)',
                        boxShadow: '0 4px 24px rgba(0,0,0,0.2)',
                      }}
                      whileHover={{ scale: 1.05, boxShadow: '0 0 20px rgba(255,255,255,0.3)' }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => {
                        window.scrollTo({ top: 0, behavior: 'instant' });
                        setFiveFRoomEntered(true);
                      }}
                    >
                      部屋に入る
                    </motion.button>
                  </motion.div>
                </>
              )}
            </>
          )}

          {/* 4F 扉演出 */}
          {currentFloorId === '4F' && (
            <>
              {/* Phase 0: ボタンのみ（スクロール底で表示） */}
              {doorPhase4 === 'idle' && (
                <motion.div style={{
                  position: 'fixed', inset: 0,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  opacity: floor4DoorButtonOpacity,
                  zIndex: 16,
                  pointerEvents: 'none',
                }}>
                  <motion.button
                    style={{
                      pointerEvents: 'auto',
                      padding: '16px 48px',
                      borderRadius: '40px',
                      // 白い扉など明るい写真の上でも読めるよう、うっすら暗い地に白い字
                      background: 'rgba(40,30,20,0.4)',
                      color: '#fff',
                      border: '1px solid rgba(255,255,255,0.5)',
                      textShadow: '0 1px 4px rgba(0,0,0,0.5)',
                      fontSize: '1.1rem',
                      fontFamily: 'var(--font-jp)',
                      letterSpacing: '0.2em',
                      cursor: 'pointer',
                      backdropFilter: 'blur(16px)',
                      WebkitBackdropFilter: 'blur(16px)',
                      boxShadow: '0 4px 24px rgba(0,0,0,0.2)',
                    }}
                    whileHover={{ scale: 1.05, background: 'rgba(40,30,20,0.55)' }}
                    whileTap={{ scale: 0.97 }}
                    onClick={handleDoor4Open}
                  >
                    扉を開ける
                  </motion.button>
                </motion.div>
              )}

              {/* Phase 1-3: 扉フェードイン → 黒 → 開く */}
              {doorPhase4 !== 'idle' && (
                <>
                  {/* 扉の下の黒背景（部屋に入ったらフェードアウトして中身を見せる） */}
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: fourFRoomEntered ? 0 : (doorPhase4 === 'darken' || doorPhase4 === 'open' ? 1 : 0) }}
                    transition={{ duration: fourFRoomEntered ? 0.8 : 0.5 }}
                    style={{ position: 'fixed', inset: 0, background: '#000', zIndex: 29, pointerEvents: fourFRoomEntered ? 'none' : 'auto' }}
                  />
                  {/* 左扉 */}
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{
                      opacity: 1,
                      x: doorPhase4 === 'open' ? '-100%' : '0%',
                    }}
                    transition={{
                      opacity: { duration: 0.8 },
                      x: { duration: 2.2, ease: [0.33, 0.0, 0.2, 1.0] },
                    }}
                    style={{
                      position: 'fixed', top: 0, left: 0,
                      width: '50vw', height: '100vh',
                      backgroundImage: `url(${imgDoor4Left})`,
                      backgroundSize: 'cover',
                      backgroundPosition: 'right center',
                      zIndex: 30,
                    }}
                  />
                  {/* 右扉 */}
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{
                      opacity: 1,
                      x: doorPhase4 === 'open' ? '100%' : '0%',
                    }}
                    transition={{
                      opacity: { duration: 0.8 },
                      x: { duration: 2.2, ease: [0.33, 0.0, 0.2, 1.0] },
                    }}
                    style={{
                      position: 'fixed', top: 0, right: 0,
                      width: '50vw', height: '100vh',
                      backgroundImage: `url(${imgDoor4Right})`,
                      backgroundSize: 'cover',
                      backgroundPosition: 'left center',
                      zIndex: 30,
                    }}
                  />
                </>
              )}

              {/* Phase 3: 扉が開いた後、部屋に入るボタンの前にフロア紹介文を表示 */}
              {doorPhase4 === 'open' && !fourFRoomEntered && (
                <>
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.6, delay: 2.2 }}
                    className="floor-door-text"
                    style={{
                      position: 'fixed', top: '6vh', left: '5vw', right: '5vw', bottom: '22vh', zIndex: 31, // スマホでは右上のボタンと重ならないよう下げる（index.css の .floor-door-text）
                      overflowY: 'auto',
                      display: 'flex', justifyContent: 'center',
                    }}
                  >
                    <div style={{
                      maxWidth: '700px', width: '100%',
                      margin: 'auto 0',
                      color: 'white',
                      fontFamily: 'var(--font-jp)',
                      lineHeight: 2.6,
                      textAlign: 'center',
                      fontSize: 'clamp(0.66rem, 3.3vw, 1rem)',
                      wordBreak: 'keep-all',
                      overflowWrap: 'break-word',
                      textShadow: '0 2px 8px rgba(0,0,0,0.8)',
                    }}>
                      <h3 style={{ margin: '0 0 20px', fontSize: 'clamp(0.9rem, 4.2vw, 1.3rem)', fontWeight: 'bold', color: 'var(--floor-4)' }}>
                        思考を超えた先に、本当の可能性がある。
                      </h3>
                      <p style={{ margin: '0 0 16px' }}>
                        ようこそ、マインドデザイン研究所が体系化した<br />
                        「心の階層」、第4フロアへ。
                      </p>
                      <p style={{ margin: '0 0 16px' }}>
                        ここまでのプロセスでは、<br />
                        自分を知り、自分を整え、自分を信じる力を育ててきました。<br />
                        しかし、その力だけでは、人生の本質的な変化は起こりません。<br />
                        なぜなら、私たちを制限しているものの多くは、<br />
                        能力ではなく、「思い込み」という見えない枠組みだからです。
                      </p>
                      <p style={{ margin: '0 0 16px' }}>
                        この「プロセス4」では、これまで無意識に握りしめてきた価値観や固定観念を手放し、潜在意識が本来持っている可能性を解放していきます。
                      </p>
                      <p style={{ margin: '0 0 20px' }}>
                        この講義では、以下の3つのステップで、「自己変容」のプロセスを体感していきます。
                      </p>

                      <div style={{ marginBottom: '18px' }}>
                        <p style={{ margin: '0 0 8px', fontWeight: 'bold' }}>1. 思考の枠を超える</p>
                        <p style={{ margin: 0, color: 'rgba(255,255,255,0.85)' }}>
                          人は、現実を見ているのではありません。自分の思考を通して、現実を解釈しています。「無理だ」「難しい」「自分には向いていない」そのすべては、過去につくられた思考のフィルター。そのフィルターを外した瞬間、世界はまったく違う姿を見せ始めます。
                        </p>
                      </div>

                      <div style={{ marginBottom: '18px' }}>
                        <p style={{ margin: '0 0 8px', fontWeight: 'bold' }}>2. 潜在意識とつながる</p>
                        <p style={{ margin: 0, color: 'rgba(255,255,255,0.85)' }}>
                          頭で考え続ける限り、変化には限界があります。本当に人生を動かすのは、言葉になる前の感覚。まだ意識していない、心の深い領域です。思考を静め、心で感じる力を取り戻すことで、潜在意識は静かに動き始めます。
                        </p>
                      </div>

                      <div style={{ marginBottom: '20px' }}>
                        <p style={{ margin: '0 0 8px', fontWeight: 'bold' }}>3. 「変わる」のではなく、「還る」</p>
                        <p style={{ margin: 0, color: 'rgba(255,255,255,0.85)' }}>
                          自己変容とは、新しい自分をつくることではありません。本来持っていた可能性を、思い出すこと。恐れも、執着も、他者から与えられた評価も手放したとき、あなたの中に眠っていた力は、自然に目を覚まします。心の枠が外れた瞬間、人生の枠も外れていく。昨日までの自分では、見えなかった景色。昨日までの自分では、選ばなかった未来。それらが自然に広がり始めます。
                        </p>
                      </div>

                      <p style={{ margin: '0 0 16px' }}>
                        自己変容とは、「努力して変わる」ことではなく、<br />
                        本来の自分という可能性に、もう一度出会うこと。
                      </p>

                      <p style={{ margin: 0, fontWeight: 'bold' }}>
                        マインドプロセス4は、あなたの人生を大きく変える、<br />
                        心の転換点となるでしょう。
                      </p>
                    </div>
                  </motion.div>

                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, delay: 2.2 }}
                    style={{
                      position: 'fixed', bottom: '10vh', left: 0, right: 0,
                      display: 'flex', justifyContent: 'center', zIndex: 31,
                    }}
                  >
                    <motion.button
                      style={{
                        padding: '16px 48px',
                        borderRadius: '40px',
                        background: 'rgba(255,255,255,0.12)',
                        color: '#fff',
                        border: '1px solid rgba(255,255,255,0.35)',
                        fontSize: '1.1rem',
                        fontWeight: 'bold',
                        fontFamily: 'var(--font-jp)',
                        letterSpacing: '0.1em',
                        cursor: 'pointer',
                        backdropFilter: 'blur(10px)',
                        boxShadow: '0 4px 24px rgba(0,0,0,0.2)',
                      }}
                      whileHover={{ scale: 1.05, boxShadow: '0 0 20px rgba(255,255,255,0.3)' }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => {
                        window.scrollTo({ top: 0, behavior: 'instant' });
                        setFourFRoomEntered(true);
                      }}
                    >
                      部屋に入る
                    </motion.button>
                  </motion.div>
                </>
              )}
            </>
          )}

          {/* 3F 扉演出 */}
          {currentFloorId === '3F' && (
            <>
              {/* Phase 0: ボタンのみ（スクロール底で表示） */}
              {doorPhase3 === 'idle' && (
                <motion.div style={{
                  position: 'fixed', inset: 0,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  opacity: floor3DoorButtonOpacity,
                  zIndex: 16,
                  pointerEvents: 'none',
                }}>
                  <motion.button
                    style={{
                      pointerEvents: 'auto',
                      padding: '16px 48px',
                      borderRadius: '40px',
                      // 白い扉など明るい写真の上でも読めるよう、うっすら暗い地に白い字
                      background: 'rgba(40,30,20,0.4)',
                      color: '#fff',
                      border: '1px solid rgba(255,255,255,0.5)',
                      textShadow: '0 1px 4px rgba(0,0,0,0.5)',
                      fontSize: '1.1rem',
                      fontFamily: 'var(--font-jp)',
                      letterSpacing: '0.2em',
                      cursor: 'pointer',
                      backdropFilter: 'blur(16px)',
                      WebkitBackdropFilter: 'blur(16px)',
                      boxShadow: '0 4px 24px rgba(0,0,0,0.2)',
                    }}
                    whileHover={{ scale: 1.05, background: 'rgba(40,30,20,0.55)' }}
                    whileTap={{ scale: 0.97 }}
                    onClick={handleDoor3Open}
                  >
                    扉を開ける
                  </motion.button>
                </motion.div>
              )}

              {/* Phase 1-3: 扉フェードイン → 黒 → 開く */}
              {doorPhase3 !== 'idle' && (
                <>
                  {/* 扉の下の黒背景（部屋に入ったらフェードアウトして中身を見せる） */}
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: threeFRoomEntered ? 0 : (doorPhase3 === 'darken' || doorPhase3 === 'open' ? 1 : 0) }}
                    transition={{ duration: threeFRoomEntered ? 0.8 : 0.5 }}
                    style={{ position: 'fixed', inset: 0, background: '#000', zIndex: 29, pointerEvents: threeFRoomEntered ? 'none' : 'auto' }}
                  />
                  {/* 左扉 */}
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{
                      opacity: 1,
                      x: doorPhase3 === 'open' ? '-100%' : '0%',
                    }}
                    transition={{
                      opacity: { duration: 0.8 },
                      x: { duration: 2.2, ease: [0.33, 0.0, 0.2, 1.0] },
                    }}
                    style={{
                      position: 'fixed', top: 0, left: 0,
                      width: '50vw', height: '100vh',
                      backgroundImage: `url(${imgDoor3Left})`,
                      backgroundSize: 'cover',
                      backgroundPosition: 'right center',
                      zIndex: 30,
                    }}
                  />
                  {/* 右扉 */}
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{
                      opacity: 1,
                      x: doorPhase3 === 'open' ? '100%' : '0%',
                    }}
                    transition={{
                      opacity: { duration: 0.8 },
                      x: { duration: 2.2, ease: [0.33, 0.0, 0.2, 1.0] },
                    }}
                    style={{
                      position: 'fixed', top: 0, right: 0,
                      width: '50vw', height: '100vh',
                      backgroundImage: `url(${imgDoor3Right})`,
                      backgroundSize: 'cover',
                      backgroundPosition: 'left center',
                      zIndex: 30,
                    }}
                  />
                </>
              )}

              {/* Phase 3: 扉が開いた後、部屋に入るボタンの前にフロア紹介文を表示 */}
              {doorPhase3 === 'open' && !threeFRoomEntered && (
                <>
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.6, delay: 2.2 }}
                    className="floor-door-text"
                    style={{
                      position: 'fixed', top: '6vh', left: '5vw', right: '5vw', bottom: '22vh', zIndex: 31, // スマホでは右上のボタンと重ならないよう下げる（index.css の .floor-door-text）
                      overflowY: 'auto',
                      display: 'flex', justifyContent: 'center',
                    }}
                  >
                    <div style={{
                      maxWidth: '700px', width: '100%',
                      margin: 'auto 0',
                      color: 'white',
                      fontFamily: 'var(--font-jp)',
                      lineHeight: 2.6,
                      textAlign: 'center',
                      fontSize: 'clamp(0.66rem, 3.3vw, 1rem)',
                      wordBreak: 'keep-all',
                      overflowWrap: 'break-word',
                      textShadow: '0 2px 8px rgba(0,0,0,0.8)',
                    }}>
                      <h3 style={{ margin: '0 0 20px', fontSize: 'clamp(0.9rem, 4.2vw, 1.3rem)', fontWeight: 'bold', color: 'var(--floor-3)' }}>
                        心の軸が整うと、人生はぶれなくなる。
                      </h3>
                      <p style={{ margin: '0 0 16px' }}>
                        ようこそ、マインドデザイン研究所が体系化した<br />
                        「心の階層」、第3フロアへ。
                      </p>
                      <p style={{ margin: '0 0 16px' }}>
                        ここまでのプロセスでは、自分自身を知り、心を整え、<br />
                        感情や思考との向き合い方を学んできました。
                      </p>
                      <p style={{ margin: '0 0 16px' }}>
                        しかし、それだけでは、人生の選択に迷いは残ります。
                      </p>
                      <p style={{ margin: '0 0 16px' }}>
                        「どうすればいいのか。」<br />
                        ではなく、「私は、どう在りたいのか。」<br />
                        その問いに答えられる心を育てること。<br />
                        それが、この「プロセス3」の目的です。
                      </p>
                      <p style={{ margin: 0 }}>
                        この講義では、以下の3つのステップで、<br />
                        「揺るぎない自分軸」を育てていきます。
                      </p>
                    </div>
                  </motion.div>

                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, delay: 2.2 }}
                    style={{
                      position: 'fixed', bottom: '10vh', left: 0, right: 0,
                      display: 'flex', justifyContent: 'center', zIndex: 31,
                    }}
                  >
                    <motion.button
                      style={{
                        padding: '16px 48px',
                        borderRadius: '40px',
                        background: 'rgba(255,255,255,0.12)',
                        color: '#fff',
                        border: '1px solid rgba(255,255,255,0.35)',
                        fontSize: '1.1rem',
                        fontWeight: 'bold',
                        fontFamily: 'var(--font-jp)',
                        letterSpacing: '0.1em',
                        cursor: 'pointer',
                        backdropFilter: 'blur(10px)',
                        boxShadow: '0 4px 24px rgba(0,0,0,0.2)',
                      }}
                      whileHover={{ scale: 1.05, boxShadow: '0 0 20px rgba(255,255,255,0.3)' }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => {
                        window.scrollTo({ top: 0, behavior: 'instant' });
                        setThreeFRoomEntered(true);
                      }}
                    >
                      部屋に入る
                    </motion.button>
                  </motion.div>
                </>
              )}
            </>
          )}

          {/* 2F 扉演出 */}
          {currentFloorId === '2F' && (
            <>
              {/* Phase 0: ボタンのみ（スクロール底で表示） */}
              {doorPhase2 === 'idle' && (
                <motion.div style={{
                  position: 'fixed', inset: 0,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  opacity: floor2DoorButtonOpacity,
                  zIndex: 16,
                  pointerEvents: 'none',
                }}>
                  <motion.button
                    style={{
                      pointerEvents: 'auto',
                      padding: '16px 48px',
                      borderRadius: '40px',
                      // 白い扉など明るい写真の上でも読めるよう、うっすら暗い地に白い字
                      background: 'rgba(40,30,20,0.4)',
                      color: '#fff',
                      border: '1px solid rgba(255,255,255,0.5)',
                      textShadow: '0 1px 4px rgba(0,0,0,0.5)',
                      fontSize: '1.1rem',
                      fontFamily: 'var(--font-jp)',
                      letterSpacing: '0.2em',
                      cursor: 'pointer',
                      backdropFilter: 'blur(16px)',
                      WebkitBackdropFilter: 'blur(16px)',
                      boxShadow: '0 4px 24px rgba(0,0,0,0.2)',
                    }}
                    whileHover={{ scale: 1.05, background: 'rgba(40,30,20,0.55)' }}
                    whileTap={{ scale: 0.97 }}
                    onClick={handleDoor2Open}
                  >
                    扉を開ける
                  </motion.button>
                </motion.div>
              )}

              {/* Phase 1-3: 扉フェードイン → 黒 → 開く */}
              {doorPhase2 !== 'idle' && (
                <>
                  {/* 扉の下の黒背景（部屋に入ったらフェードアウトして中身を見せる） */}
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: twoFRoomEntered ? 0 : (doorPhase2 === 'darken' || doorPhase2 === 'open' ? 1 : 0) }}
                    transition={{ duration: twoFRoomEntered ? 0.8 : 0.5 }}
                    style={{ position: 'fixed', inset: 0, background: '#000', zIndex: 29, pointerEvents: twoFRoomEntered ? 'none' : 'auto' }}
                  />
                  {/* 左扉 */}
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{
                      opacity: 1,
                      x: doorPhase2 === 'open' ? '-100%' : '0%',
                    }}
                    transition={{
                      opacity: { duration: 0.8 },
                      x: { duration: 2.2, ease: [0.33, 0.0, 0.2, 1.0] },
                    }}
                    style={{
                      position: 'fixed', top: 0, left: 0,
                      width: '50vw', height: '100vh',
                      backgroundImage: `url(${imgDoor2Left})`,
                      backgroundSize: 'cover',
                      backgroundPosition: 'right center',
                      zIndex: 30,
                    }}
                  />
                  {/* 右扉 */}
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{
                      opacity: 1,
                      x: doorPhase2 === 'open' ? '100%' : '0%',
                    }}
                    transition={{
                      opacity: { duration: 0.8 },
                      x: { duration: 2.2, ease: [0.33, 0.0, 0.2, 1.0] },
                    }}
                    style={{
                      position: 'fixed', top: 0, right: 0,
                      width: '50vw', height: '100vh',
                      backgroundImage: `url(${imgDoor2Right})`,
                      backgroundSize: 'cover',
                      backgroundPosition: 'left center',
                      zIndex: 30,
                    }}
                  />
                </>
              )}

              {/* Phase 3: 扉が開いた後、部屋に入るボタンの前にフロア紹介文を表示 */}
              {doorPhase2 === 'open' && !twoFRoomEntered && (
                <>
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.6, delay: 2.2 }}
                    className="floor-door-text"
                    style={{
                      position: 'fixed', top: '6vh', left: '5vw', right: '5vw', bottom: '22vh', zIndex: 31, // スマホでは右上のボタンと重ならないよう下げる（index.css の .floor-door-text）
                      overflowY: 'auto',
                      display: 'flex', justifyContent: 'center',
                    }}
                  >
                    <div style={{
                      maxWidth: '700px', width: '100%',
                      margin: 'auto 0',
                      color: 'white',
                      fontFamily: 'var(--font-jp)',
                      lineHeight: 2.6,
                      textAlign: 'center',
                      fontSize: 'clamp(0.66rem, 3.3vw, 1rem)',
                      wordBreak: 'keep-all',
                      overflowWrap: 'break-word',
                      textShadow: '0 2px 8px rgba(0,0,0,0.8)',
                    }}>
                      <h3 style={{ margin: '0 0 20px', fontSize: 'clamp(0.9rem, 4.2vw, 1.3rem)', fontWeight: 'bold', color: 'var(--floor-2)' }}>
                        心が整うと、人生は穏やかに動き始める。
                      </h3>
                      <p style={{ margin: '0 0 16px' }}>
                        ようこそ、マインドデザイン研究所が体系化した<br />
                        「心の階層」、第2フロアへ。
                      </p>
                      <p style={{ margin: '0 0 16px' }}>
                        第1フロアでは、自分自身を知ることから始めました。
                      </p>
                      <p style={{ margin: '0 0 16px' }}>
                        しかし、知ることと、受け入れることは違います。<br />
                        自分の弱さ。<br />
                        迷い。<br />
                        感情の揺れ。<br />
                        思い通りにならない自分。
                      </p>
                      <p style={{ margin: '0 0 16px' }}>
                        そのすべてを否定していては、心はいつまでも緊張したままです。
                      </p>
                      <p style={{ margin: '0 0 16px' }}>
                        この「プロセス2」では、心と対立するのではなく、<br />
                        心と調和することを学んでいきます。
                      </p>
                      <p style={{ margin: 0 }}>
                        この講義では、以下の3つのステップで、<br />
                        「整った心」を育んでいきます。
                      </p>
                    </div>
                  </motion.div>

                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, delay: 2.2 }}
                    style={{
                      position: 'fixed', bottom: '10vh', left: 0, right: 0,
                      display: 'flex', justifyContent: 'center', zIndex: 31,
                    }}
                  >
                    <motion.button
                      style={{
                        padding: '16px 48px',
                        borderRadius: '40px',
                        background: 'rgba(255,255,255,0.12)',
                        color: '#fff',
                        border: '1px solid rgba(255,255,255,0.35)',
                        fontSize: '1.1rem',
                        fontWeight: 'bold',
                        fontFamily: 'var(--font-jp)',
                        letterSpacing: '0.1em',
                        cursor: 'pointer',
                        backdropFilter: 'blur(10px)',
                        boxShadow: '0 4px 24px rgba(0,0,0,0.2)',
                      }}
                      whileHover={{ scale: 1.05, boxShadow: '0 0 20px rgba(255,255,255,0.3)' }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => {
                        window.scrollTo({ top: 0, behavior: 'instant' });
                        setTwoFRoomEntered(true);
                      }}
                    >
                      部屋に入る
                    </motion.button>
                  </motion.div>
                </>
              )}
            </>
          )}

          <header style={{ position: 'fixed', top: 0, left: 0, right: 0, padding: '20px', zIndex: 100, display: 'flex', justifyContent: 'space-between', alignItems: 'center', pointerEvents: 'none' }}>
            <div />

            {/* 右上から: 設定 / 大学ルームマップ（押すと 大学ルームマップへ戻る・本館フロアガイド・階層選択 のメニューを開閉） */}
            <div style={{ display: 'flex', gap: '8px', alignItems: 'center', pointerEvents: 'auto' }}>
              {/* 大学ルームマップ（トグル）。見た目は index.css の .hdr-btn / .hdr-menu（同じ茶色で、ふだん → マウスを乗せる・開く → メニューの項目に乗せる の順に薄くなる） */}
              <div ref={navMenuRef} style={{ position: 'relative' }}>
                <button
                  className={navMenuOpen ? 'hdr-btn hdr-nav-btn is-open' : 'hdr-btn hdr-nav-btn'}
                  onClick={() => setNavMenuOpen((open) => !open)}
                  title="大学ルームマップ"
                  aria-haspopup="menu"
                  aria-expanded={navMenuOpen}
                >
                  <MapPin size={16} /> <span className="header-btn-label">大学ルームマップ</span>
                  <ChevronDown size={14} style={{ marginLeft: 'auto', transition: 'transform 0.2s', transform: navMenuOpen ? 'rotate(180deg)' : 'none' }} />
                </button>

                <AnimatePresence>
                  {navMenuOpen && (
                    <motion.div
                      role="menu"
                      className="hdr-menu"
                      initial={{ opacity: 0, y: -6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.15 }}
                    >
                      {[
                        { label: '大学ルームマップへ', icon: <MapPin size={16} />, onClick: handleBackToMap },
                        { label: '本館フロアガイド', icon: <Building2 size={16} />, onClick: handleOpenFloorGuide },
                        { label: '階層選択', icon: <ArrowUpDown size={16} />, onClick: handleOpenElevator },
                      ].map(({ label, icon, onClick }) => (
                        <button
                          key={label}
                          role="menuitem"
                          className="hdr-menu-item"
                          onClick={() => { setNavMenuOpen(false); onClick(); }}
                        >
                          {icon} {label}
                        </button>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Admin Toggle Button */}
              <button
                className={isAdminMode ? 'hdr-btn hdr-icon-btn is-admin' : 'hdr-btn hdr-icon-btn'}
                onClick={toggleAdminMode}
                title="設定（管理モード切り替え）"
              >
                <Settings size={20} />
              </button>
            </div>
          </header>

          {/* Mobile Navigation Overlay */}
          <AnimatePresence>
            {mobileMenuOpen && (
              <motion.div
                initial={{ opacity: 0, x: '100%' }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: '100%' }}
                transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                style={{
                  // PC の右から出るエレベーターと同じく、明るいすりガラスにする（各階の文字は濃い色なので、暗い背景だと読めない）
                  position: 'fixed', inset: 0, zIndex: 200,
                  background: 'rgba(236, 236, 240, 0.82)', backdropFilter: 'blur(24px)', WebkitBackdropFilter: 'blur(24px)',
                  padding: '0', overflowY: 'auto',
                }}
              >
                  <div style={{ position: 'relative' }}>
                    {/* 上の帯: 見出しと閉じるボタン（階の番号と重ならないよう、一覧の上に分けて置く） */}
                    <div style={{
                      position: 'sticky', top: 0, zIndex: 2, height: '48px',
                      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                      padding: '0 8px 0 16px', boxSizing: 'border-box',
                      background: 'rgba(236, 236, 240, 0.92)', borderBottom: '1px solid rgba(0,0,0,0.08)',
                      color: '#333', fontFamily: 'var(--font-jp)', fontWeight: 'bold', fontSize: '0.9rem', letterSpacing: '0.1em',
                    }}>
                      階層選択
                      <button
                        onClick={() => setMobileMenuOpen(false)}
                        style={{
                          width: '40px', height: '40px', borderRadius: '50%',
                          background: 'transparent', border: 'none',
                          color: '#333', cursor: 'pointer',
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                        }}
                        title="閉じる"
                        aria-label="閉じる"
                      >
                        <X size={20} />
                      </button>
                    </div>
                    <SpiralNav floors={activeFloors} onSelectFloor={(id) => {
                      setMobileMenuOpen(false);
                      const targetIndex = activeFloors.findIndex(f => f.id === id);
                      const direction = targetIndex < effectiveActiveFloorIndex ? 'stairs-up' : 'stairs-down';
                      setTransitionTargetFloor(id);
                      performTransition(direction, () => {
                        setCurrentFloorId(id);
                        setShowFloorIntro(true);
                      });
                    }} />
                  </div>
              </motion.div>
            )}
          </AnimatePresence>

          <main style={{ minHeight: '100vh', paddingTop: '100px', paddingBottom: '60px', paddingLeft: '20px', paddingRight: '20px', maxWidth: '1200px', margin: '0 auto', display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) 340px', gap: '40px', alignItems: 'start' }}>

            {/* Left Column: Content */}
            <div>
              <AnimatePresence mode="wait">
                {!currentFloorId ? (
                  /* Hero View */
                  <motion.div
                    key="hero"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    transition={{ duration: 0.5 }}
                    style={{ marginTop: '5vh' }}
                  >
                    <h1 style={{ fontSize: 'clamp(2.5rem, 6vw, 5rem)', lineHeight: 1.1, marginBottom: '24px' }}>
                      {activeBuilding.name}<br /><span className="text-gradient">Entrance</span>
                    </h1>
                    <p style={{ fontSize: '1.2rem', color: 'var(--text-muted)', maxWidth: '600px', marginBottom: '40px' }}>
                      {activeBuilding.description}
                    </p>

                    {/* Building Selector (Bottom) - buttons */}
                    <div style={{ marginBottom: '40px', display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
                      <button
                        onClick={handleBackToMap}
                        className="glass-panel"
                        style={{
                          padding: '12px 24px',
                          borderRadius: '40px',
                          cursor: 'pointer',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '8px',
                          background: 'rgba(0,0,0,0.3)',
                          border: '1px solid var(--glass-border)',
                          color: 'var(--text-muted)'
                        }}
                      >
                        <MapPin size={16} /> マップへ戻る
                      </button>

                      <button
                        onClick={handleEnterFloor}
                        className="glass-panel"
                        style={{
                          padding: '16px 32px',
                          borderRadius: '40px',
                          color: 'white',
                          fontSize: '1.1rem',
                          fontWeight: 'bold',
                          cursor: 'pointer',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '12px',
                          background: 'rgba(255,255,255,0.12)',
                          border: '1px solid rgba(255,255,255,0.35)',
                          backdropFilter: 'blur(10px)',
                          textShadow: 'none'
                        }}
                      >
                        {activeBuilding.name}に入る <ChevronDown />
                      </button>
                    </div>
                  </motion.div>
                ) : (
                  /* Floor View */
                  <motion.div
                    key={currentFloorId}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    transition={{ duration: 0.4 }}
                  >
                    {/* 左上の階の表示（「7階」など）。0階は背景の広間・本棚を見せたいので出さない */}
                    {activeFloor.id !== '0F' && (
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
                        <span style={{
                          fontSize: '3rem', fontWeight: 'bold', color: activeFloor.color, lineHeight: 1,
                          // 白い廊下（2階など）の上でも読めるよう、輪郭に薄い影
                          textShadow: '0 1px 2px rgba(0,0,0,0.45), 0 2px 12px rgba(0,0,0,0.35)',
                        }}>
                          {floorLabel(activeFloor.id)}
                        </span>
                      </div>
                    )}

                    {/* Enhanced Classroom Component */}
                    {currentFloorId !== 'B1' && <Classroom currentFloorId={currentFloorId} lectures={lectures} sixFRoomEntered={sixFRoomEntered} sevenFRoomEntered={sevenFRoomEntered} fiveFRoomEntered={fiveFRoomEntered} fourFRoomEntered={fourFRoomEntered} threeFRoomEntered={threeFRoomEntered} twoFRoomEntered={twoFRoomEntered} floor0Books={floor0Books.books} floor0Series={floor0Books.series} floor0Pickup={floor0Books.pickup} floor0ZoneProgress={floor0ZoneProgress} floor0ShelfProgress={floor0ShelfProgress} floor0Zone={floor0Zone} onFloor0ZoneChange={setFloor0Zone} room7RevealOpacity={room7RevealOpacity} />}

                    {/* 7F 部屋の中の背景クロスフェード用に、スクロールできる余地を確保 */}
                    {currentFloorId === '7F' && sevenFRoomEntered && (
                      <div style={{ height: '150vh' }} />
                    )}


                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Right Column: エレベーター（Desktop） */}
            <div className="desktop-nav" style={{ display: 'none' }}>
              {/* エレベーターに入るボタン（本館に入ってすぐのエントランスだけ。各フロア内では出さず、右上の「階層選択」を使う） */}
              {!currentFloorId && !showFloorElevator && (curtainPhase === 'idle' || sixFRoomEntered) && (doorPhase7 === 'idle' || sevenFRoomEntered) && (doorPhase5 === 'idle' || fiveFRoomEntered) && (doorPhase4 === 'idle' || fourFRoomEntered) && (doorPhase3 === 'idle' || threeFRoomEntered) && (doorPhase2 === 'idle' || twoFRoomEntered) && (
                <motion.div
                  key={`elev-btn-${currentFloorId ?? 'entrance'}`}
                  style={{
                    position: 'fixed', bottom: '6vh', left: 0, right: 0,
                    display: 'flex', justifyContent: 'center', zIndex: 120,
                    opacity: currentFloorId === '6F' ? (sixFRoomEntered ? 1 : floor6NavOpacity) : currentFloorId === '7F' ? (sevenFRoomEntered ? 1 : floor7NavOpacity) : currentFloorId === '5F' ? (fiveFRoomEntered ? 1 : floor5NavOpacity) : currentFloorId === '4F' ? (fourFRoomEntered ? 1 : floor4NavOpacity) : currentFloorId === '3F' ? (threeFRoomEntered ? 1 : floor3NavOpacity) : currentFloorId === '2F' ? (twoFRoomEntered ? 1 : floor2NavOpacity) : 1,
                    pointerEvents: currentFloorId === '6F' ? (sixFRoomEntered ? 'auto' : floor6NavPointer) : currentFloorId === '7F' ? (sevenFRoomEntered ? 'auto' : floor7NavPointer) : currentFloorId === '5F' ? (fiveFRoomEntered ? 'auto' : floor5NavPointer) : currentFloorId === '4F' ? (fourFRoomEntered ? 'auto' : floor4NavPointer) : currentFloorId === '3F' ? (threeFRoomEntered ? 'auto' : floor3NavPointer) : currentFloorId === '2F' ? (twoFRoomEntered ? 'auto' : floor2NavPointer) : 'auto',
                  }}>
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setShowFloorElevator(true)}
                    style={{
                      padding: '14px 44px',
                      borderRadius: '40px',
                      background: 'rgba(255,255,255,0.15)',
                      color: '#fff',
                      border: '1px solid rgba(255,255,255,0.4)',
                      fontSize: '1rem',
                      fontWeight: 'bold',
                      cursor: 'pointer',
                      backdropFilter: 'blur(8px)',
                      letterSpacing: '0.15em',
                      fontFamily: 'var(--font-jp)',
                    }}
                  >
                    エレベーターに入る
                  </motion.button>
                </motion.div>
              )}

              {/* エレベーターパネル（右からスライドイン） */}
              <AnimatePresence>
                {showFloorElevator && (
                  <motion.div
                    initial={{ x: '100%' }}
                    animate={{ x: '0%' }}
                    exit={{ x: '100%' }}
                    transition={{ duration: 0.4, ease: 'easeOut' }}
                    style={{
                      position: 'fixed', top: 0, right: 0, bottom: 0,
                      width: 'min(500px, 90vw)', zIndex: 150,
                      background: 'rgba(255,255,255,0.08)',
                      borderLeft: '1px solid rgba(255,255,255,0.2)',
                      backdropFilter: 'blur(24px)',
                      WebkitBackdropFilter: 'blur(24px)',
                      overflow: 'visible',
                    }}
                  >
                    <div style={{ position: 'relative', height: '100%' }}>
                      <button
                        onClick={() => setShowFloorElevator(false)}
                        style={{
                          position: 'absolute', top: 0, left: '-40px', zIndex: 2,
                          width: '40px', height: 'calc(100vh / 9)', borderRadius: 0,
                          backgroundColor: 'rgba(255,255,255,0.18)',
                          backdropFilter: 'blur(6px)', WebkitBackdropFilter: 'blur(6px)',
                          border: '1px solid rgba(255,255,255,0.2)', borderRight: 'none',
                          color: '#333', cursor: 'pointer',
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          boxShadow: '0 2px 8px rgba(0,0,0,0.3)',
                        }}
                        title="閉じる"
                      >
                        <X size={16} />
                      </button>
                      <div style={{ height: '100%', overflowY: 'auto' }}>
                        <SpiralNav floors={activeFloors} onSelectFloor={(id) => {
                          setShowFloorElevator(false);
                          const targetIndex = activeFloors.findIndex(f => f.id === id);
                          const direction = targetIndex < effectiveActiveFloorIndex ? 'stairs-up' : 'stairs-down';
                          setTransitionTargetFloor(id);
                          performTransition(direction, () => {
                            setCurrentFloorId(id);
                            setShowFloorIntro(true);
                          });
                        }} />
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <style>{`
          @media (min-width: 900px) {
            .desktop-nav { display: block !important; }
          }
          @media (max-width: 899px) {
             .header-btn-label { display: none; }
             main { grid-template-columns: 1fr !important; }
             .desktop-nav { display: none !important; }
          }
        `}</style>
          </main>
        </>
      )}
    </div>
  );
}

export default App;
