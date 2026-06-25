import { useState, useEffect, useRef } from 'react'

const MatrixRain = () => {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789$+-*/=%""\'#&_(),.;:?!\\|{}<>[]^~';
    const fontSize = 16;
    const columns = canvas.width / fontSize;
    const drops = Array.from({ length: columns }).fill(1);

    const draw = () => {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.05)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = '#0F0';
      ctx.font = fontSize + 'px monospace';

      for (let i = 0; i < drops.length; i++) {
        const text = letters[Math.floor(Math.random() * letters.length)];
        ctx.fillText(text, i * fontSize, drops[i] * fontSize);
        if (drops[i] * fontSize > canvas.height && Math.random() > 0.975) {
          drops[i] = 0;
        }
        drops[i]++;
      }
    };

    const interval = setInterval(draw, 33);
    return () => clearInterval(interval);
  }, []);

  return <canvas ref={canvasRef} className="matrix-bg" />;
};

const TerminalPrompt = ({ path }) => <span className="prompt">ieg-admin@matrix:{path}$</span>;

const fileSystem = {
  "about.txt": "Merhaba, ben İbrahim Emre Güleç. Bilgisayar mühendisliği 2.sınıf öğrencisiyim.Balıkesir Üniversitesinde öğrenim görmekteyim. Yazılım geliştirme ve donanım prototipleme tutkunuyum. Hem kodluyor hem lehimliyorum.",
  "skills.txt": "C#, Java (Veri Yapıları), Python, React, Fusion 360, Lojik Devre Tasarımı.",
  "projects": {
    "ieg-muhendislik.txt": "Python, PyQt5 ve SQLite ile geliştirilen Kasa/Finans defteri sistemi.",
    "galeri-otomasyon.md": "[Oto Galeri Yönetim Sistemi] PyQt5 ve SQLite ile geliştirilmiş; yetkilendirme (admin/user), araç alım-satım ve Matplotlib ile detaylı finansal kâr/zarar raporlama modülleri içeren kapsamlı otomasyon.",
    "budget-tracker.md": "Veri analizi ve görsel bütçe raporlama uygulaması.",
    "mod24-clock.hw": "[Donanım] 555 timer ve lojik kapılar (7490, 7447, 7408 entegreleri) ile fiziksel breadboard üzerine kurulan dijital saat."
  },
  "secret": {
    "diary.txt": "Bugün de kodum çalışmadı ama neden çalışmadığını biliyorum. Gelişme var.",
    "passwords.txt": "Şifrelerim AES-256 ile şifrelendi, boşuna bakıyorsun :)"
  }
};

function App() {
  const [hasStarted, setHasStarted] = useState(false);
  const [isBooting, setIsBooting] = useState(false);
  const [bootText, setBootText] = useState('Sistem başlatılıyor...');
  
  const [currentInput, setCurrentInput] = useState('');
  const [history, setHistory] = useState([]);
  const [isProcessing, setIsProcessing] = useState(false);
  
  const [currentPathArray, setCurrentPathArray] = useState([]); 

  const bottomRef = useRef(null);
  const inputRef = useRef(null);

  const [inputHistory, setInputHistory] = useState([]); 
  const [historyIndex, setHistoryIndex] = useState(-1);

  const playSound = (type) => {
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      const ctx = new AudioContext();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      
      osc.connect(gain);
      gain.connect(ctx.destination);

      if (type === 'type') {
        osc.type = 'square';
        osc.frequency.setValueAtTime(150 + Math.random() * 50, ctx.currentTime);
        gain.gain.setValueAtTime(0.05, ctx.currentTime); 
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.05);
        osc.start();
        osc.stop(ctx.currentTime + 0.05);
      } else if (type === 'enter') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(120, ctx.currentTime);
        gain.gain.setValueAtTime(0.08, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.1);
        osc.start();
        osc.stop(ctx.currentTime + 0.1);
      } else if (type === 'boot') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(440, ctx.currentTime);
        osc.frequency.setValueAtTime(880, ctx.currentTime + 0.1);
        osc.frequency.setValueAtTime(1760, ctx.currentTime + 0.2);
        gain.gain.setValueAtTime(0.1, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.8);
        osc.start();
        osc.stop(ctx.currentTime + 0.8);
      }
    } catch (e) { console.log("Ses çalınamadı", e); }
  };

  const handleStart = () => {
    playSound('boot');
    setHasStarted(true);
    setIsBooting(true);
  };

  useEffect(() => {
    if (isBooting) {
      const bootSequence = async () => {
        await new Promise(r => setTimeout(r, 800));
        setBootText('BIOS yükleniyor... OK');
        await new Promise(r => setTimeout(r, 600));
        setBootText('RAM Kapasitesi Test Ediliyor: 16384M OK');
        await new Promise(r => setTimeout(r, 700));
        setBootText('Ses modülleri başlatılıyor (Web Audio API)... OK');
        await new Promise(r => setTimeout(r, 700));
        setBootText('Dosya sistemi (Pseudo-OS) bağlanıyor...');
        await new Promise(r => setTimeout(r, 1000));
        setIsBooting(false); 
      };
      bootSequence();
    }
  }, [isBooting]);

  useEffect(() => {
    const scrollToBottom = () => bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    scrollToBottom(); 
    const t1 = setTimeout(scrollToBottom, 300); 
    const t2 = setTimeout(scrollToBottom, 650); 
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, [history, isBooting]);

  useEffect(() => {
    if (!isProcessing && !isBooting && hasStarted) {
      inputRef.current?.focus();
    }
  }, [isProcessing, isBooting, hasStarted]);

  useEffect(() => {
    const container = document.querySelector('.terminal-container');
    if (!container) return;

    const handleMouseOver = (e) => {
      const target = e.target;
      
      if (
        target.children.length === 0 && 
        target.textContent && 
        target.tagName !== 'INPUT' && 
        target.tagName !== 'CANVAS' &&
        !target.dataset.scrambling
      ) {
        const originalText = target.dataset.original || target.textContent;
        
        if (originalText.trim() === '' || originalText.length > 200) return;

        if (!target.dataset.original) target.dataset.original = originalText;
        target.dataset.scrambling = "true";

        const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789@#$%&*<>';
        let iterations = 0;
        
        const interval = setInterval(() => {
          target.textContent = originalText.split('').map((char, index) => {
            if (char === ' ' || char === '\n') return char; 
            if (index < iterations) return originalText[index];
            return chars[Math.floor(Math.random() * chars.length)];
          }).join('');

          iterations += 1 / 2; 
          
          if (iterations >= originalText.length) {
            clearInterval(interval);
            target.textContent = originalText;
            target.dataset.scrambling = ""; 
          }
        }, 30);
      }
    };

    container.addEventListener('mouseover', handleMouseOver);
    return () => container.removeEventListener('mouseover', handleMouseOver);
  }, [hasStarted, isBooting]);

  const handleContainerClick = () => {
    if (!isProcessing && !isBooting && hasStarted) {
      inputRef.current?.focus();
    }
  };

  const getCurrentObj = () => {
    let obj = fileSystem;
    for (let path of currentPathArray) {
      obj = obj[path];
    }
    return obj;
  };

  const fetchWeather = async (commandToRun, displayPath) => {
    setIsProcessing(true);
    setHistory(prev => [...prev, { command: commandToRun, path: displayPath, output: <span className="render-anim">Meteoroloji uydu bağlantısı kuruluyor...</span> }]);
    
    try {
      const response = await fetch('https://api.open-meteo.com/v1/forecast?latitude=39.6511&longitude=27.8842&current_weather=true');
      if (!response.ok) throw new Error("Hava durumu verisi alınamadı.");
      const data = await response.json(); 
      const weather = data.current_weather; 

      const output = (
        <div className="render-anim" style={{ marginTop: '5px' }}>
          <div>[+] METEOROLOJİ BAĞLANTISI SAĞLANDI</div>
          <div style={{ color: '#008f11' }}>================================</div>
          <div>Konum      : <span style={{ color: '#fff' }}>Balıkesir, Türkiye</span></div>
          <div>Sıcaklık   : <span style={{ color: '#fff' }}>{weather.temperature} °C</span></div>
          <div>Rüzgar Hızı: <span style={{ color: '#fff' }}>{weather.windspeed} km/s</span></div>
          <div style={{ color: '#008f11' }}>================================</div>
        </div>
      );
      
      setHistory(prev => {
        const updated = [...prev];
        updated[updated.length - 1].output = output;
        return updated;
      });
    } catch (error) {
      setHistory(prev => {
        const updated = [...prev];
        updated[updated.length - 1].output = <span className="render-anim" style={{color: '#ff5555'}}>[!] BAĞLANTI HATASI: Veri çekilemedi.</span>;
        return updated;
      });
    }
    setIsProcessing(false); 
  };

  //  Ziyaretçinin bilgilerini çeken Siber Güvenlik API'si
  const fetchIpData = async (commandToRun, displayPath) => {
    setIsProcessing(true);
    setHistory(prev => [...prev, { command: commandToRun, path: displayPath, output: <span className="render-anim" style={{color: '#ff5555'}}>Tersine DNS sorgusu başlatıldı. Hedef ağ taranıyor...</span> }]);
    
    try {
      const response = await fetch('https://ipinfo.io/json');
      if (!response.ok) throw new Error("Ağ verisi alınamadı.");
      const data = await response.json(); 

      const output = (
        <div className="render-anim" style={{ marginTop: '5px' }}>
          <div style={{ color: '#ff5555', fontWeight: 'bold' }}>[!] HEDEF ZİYARETÇİ TESPİT EDİLDİ</div>
          <div style={{ color: '#008f11' }}>================================</div>
          <div>IP Adresi      : <span style={{ color: '#fff' }}>{data.ip}</span></div>
          <div>Konum          : <span style={{ color: '#fff' }}>{data.city}, {data.region}, {data.country}</span></div>
          <div>İSS (Sağlayıcı): <span style={{ color: '#fff' }}>{data.org}</span></div>
          <div>Koordinatlar   : <span style={{ color: '#fff' }}>{data.loc}</span></div>
          <div style={{ color: '#008f11' }}>================================</div>
          <div style={{ color: '#f1fa8c', marginTop: '5px' }}>Sisteminiz loglandı. Arka kapı (backdoor) protokolleri hazırlanıyor...</div>
        </div>
      );
      
      setHistory(prev => {
        const updated = [...prev];
        updated[updated.length - 1].output = output;
        return updated;
      });
    } catch (error) {
      setHistory(prev => {
        const updated = [...prev];
        updated[updated.length - 1].output = <span className="render-anim" style={{color: '#ff5555'}}>[!] SIZMA HATASI: Hedef güvenlik duvarı aşılamadı veya API engelledi.</span>;
        return updated;
      });
    }
    setIsProcessing(false); 
  };

  const simulateHelpJoke = async (commandToRun, displayPath) => {
    setIsProcessing(true); 
    setHistory(prev => [...prev, { command: commandToRun, path: displayPath, output: '' }]);

    const fastLogs = [
      "FATAL_CORE: Unauthorized memory pointer override at 0x7FFF80A3BC7D",
      "WARN: Stack smashing protection triggered in kernel space",
      "NET_ALERT: Inbound brute-force handshake registered on port 4444",
      "SYS_LOG: Rule #194 bypassed. Target privilege status changed to ROOT",
      "DUMP: 01001001 01000101 01000111 01011111 01001000 01000001 01000011 01001011",
      "CRITICAL: Cryptographic shadow keys compromised successfully",
      "EXT_TRACE: Overwriting secure_auth hashes in /etc/passwd...",
      "SYSTEM: Integrity check failed. Subsystem cascading shutdown initiated.",
      "VIRT_MEM: Allocation leak detected. Mirroring partitions...",
      "BROADCAST: Terminal socket hijacking completed [PID 3099]"
    ];

    for (let i = 0; i < fastLogs.length; i++) {
      await new Promise(resolve => setTimeout(resolve, 120));
      setHistory(prev => [...prev, { command: '', path: displayPath, output: <div style={{color: '#ff3333', fontSize: '14px', fontFamily: 'monospace'}}>{fastLogs[i]}</div> }]);
    }

    await new Promise(resolve => setTimeout(resolve, 600));

    const scarySteps = [
      "[!] KRİTİK SİSTEM İHLALİ: TERSİNE TAKİP PROTOKOLÜ TETİKLENDİ",
      "Cihaz IP adresi ve fiziksel lokasyon koordinatları loglandı.",
      "Kamera donanım modülüne sızma komutu gönderiliyor... [ BAŞARILI ]",
      "Biyometrik yüz tanıma algoritması çalıştırıldı. Kimlik tespiti yapıldı.",
    ];

    for (let i = 0; i < scarySteps.length; i++) {
      await new Promise(resolve => setTimeout(resolve, 1000));
      setHistory(prev => [...prev, { command: '', path: displayPath, output: <div className="render-anim" style={{color: '#ff3333', fontWeight: 'bold'}}>{scarySteps[i]}</div> }]);
    }

    await new Promise(resolve => setTimeout(resolve, 800));

    setHistory(prev => [...prev, { command: '', path: displayPath, output: <div style={{color: '#ff3333'}}>Kritik kullanıcı verileri şifreleniyor: %0 [░░░░░░░░░░░░░░░░░░░░]</div> }]);

    for (let pct = 5; pct <= 100; pct += 5) {
      await new Promise(resolve => setTimeout(resolve, 600)); 
      
      const blocks = '█'.repeat(pct / 5);
      const empty = '░'.repeat(20 - (pct / 5));

      setHistory(prev => {
        const updated = [...prev];
        updated[updated.length - 1] = {
          command: '',
          path: displayPath,
          output: (
            <div style={{color: '#ff3333', fontWeight: 'bold'}}>
              Kritik kullanıcı verileri şifreleniyor: %{pct} [<span style={{color: '#00ff41'}}>{blocks}</span>{empty}]
            </div>
          )
        };
        return updated;
      });
    }

    await new Promise(resolve => setTimeout(resolve, 1000));
    setHistory(prev => [...prev, { command: '', path: displayPath, output: <div className="render-anim" style={{color: '#ff3333'}}>Tüm veriler sızdırıldı. Sistem imha protokolü için geri sayım başlatılıyor...</div> }]);
    
    await new Promise(resolve => setTimeout(resolve, 2000)); 
    setHistory(prev => [...prev, { command: '', path: displayPath, output: <div className="render-anim" style={{color: '#fff'}}>...</div> }]);
    
    await new Promise(resolve => setTimeout(resolve, 1500));
    setHistory(prev => [...prev, { command: '', path: displayPath, output: <div className="render-anim" style={{color: '#50fa7b', fontWeight: 'bold', fontSize: '18px'}}>[!] ŞAKA ŞAKA! 😂 Panik yok, sakin ol ve klavyeden elini yavaşça çek...</div> }]);
    
    await new Promise(resolve => setTimeout(resolve, 1000));
    setHistory(prev => [...prev, { command: '', path: displayPath, output: <div className="render-anim" style={{color: '#50fa7b'}}>Burası sadece İEG'nin zararsız akademik portfolyosu. İşte bu sanal dünyayı yönetmen için komutlar:</div> }]);

    const helpMenu = (
      <div className="render-anim" style={{ marginTop: '10px' }}>
        <div style={{ color: '#6272a4' }}>--- Dosya Sistemi ---</div>
        <div><span style={{color:'#8be9fd'}}>ls</span>          : Klasördeki dosyaları listeler.</div>
        <div><span style={{color:'#8be9fd'}}>cd [klasör]</span> : Klasörün içine girer. (Örn: cd projects)</div>
        <div><span style={{color:'#8be9fd'}}>cd ..</span>       : Bir üst klasöre döner.</div>
        <div><span style={{color:'#8be9fd'}}>cat [dosya]</span> : Metin dosyasını okur. (Örn: cat about.txt)</div>
        <div><span style={{color:'#8be9fd'}}>pwd</span>         : Şu an bulunduğun tam yolu gösterir.</div>
        <div style={{ color: '#6272a4', marginTop: '10px' }}>--- Sistem Komutları ---</div>
        <div><span style={{color:'#ff79c6'}}>scan</span>          : (YENİ) Cihaz ağını analiz eder ve IP tespiti yapar.</div>
        <div><span style={{color:'#ff79c6'}}>weather</span>       : Balıkesir anlık hava durumu.</div>
        <div><span style={{color:'#ff79c6'}}>status --goals</span>: Kişisel gelişim hedeflerim.</div>
        <div><span style={{color:'#ff79c6'}}>math --transform</span>: Doğrusal dönüşüm hesaplar.</div>
        <div><span style={{color:'#ff79c6'}}>analyze --name</span>  : Gelişmiş isim analizi yapar.</div>
        <div><span style={{color:'#ff79c6'}}>clear</span>         : Ekranı temizler.</div>
      </div>
    );

    setHistory(prev => [...prev, { command: '', path: displayPath, output: helpMenu }]);
    setIsProcessing(false); 
  };

  const processFileSystem = (cmdParts, command) => {
    const baseCmd = cmdParts[0];
    const target = cmdParts[1];
    const currentObj = getCurrentObj();

    switch (baseCmd) {
      case 'ls':
        const keys = Object.keys(currentObj);
        if (keys.length === 0) return <div className="render-anim">Klasör boş.</div>;
        return (
          <div className="render-anim" style={{ display: 'flex', gap: '15px', flexWrap: 'wrap' }}>
            {keys.map(key => (
              <span key={key} style={{ color: typeof currentObj[key] === 'object' ? '#8be9fd' : '#f1fa8c', fontWeight: typeof currentObj[key] === 'object' ? 'bold' : 'normal' }}>
                {key}{typeof currentObj[key] === 'object' ? '/' : ''}
              </span>
            ))}
          </div>
        );

      case 'cd':
        if (!target || target === '~') {
          setCurrentPathArray([]);
          return "";
        }
        if (target === '..') {
          if (currentPathArray.length > 0) {
            setCurrentPathArray(prev => prev.slice(0, -1));
          }
          return "";
        }
        if (currentObj[target] && typeof currentObj[target] === 'object') {
          setCurrentPathArray(prev => [...prev, target]);
          return "";
        }
        return <div className="render-anim" style={{color: '#ff5555'}}>cd: {target}: Böyle bir klasör bulunamadı</div>;

      case 'cat':
        if (!target) return <div className="render-anim">Kullanım: cat [dosya_adi]</div>;
        if (currentObj[target]) {
          if (typeof currentObj[target] === 'object') {
            return <div className="render-anim" style={{color: '#ff5555'}}>cat: {target}: Bu bir klasör, dosya değil.</div>;
          }
          return <div className="render-anim" style={{ color: '#50fa7b' }}>{currentObj[target]}</div>;
        }
        return <div className="render-anim" style={{color: '#ff5555'}}>cat: {target}: Dosya bulunamadı</div>;

      case 'pwd':
        return <div className="render-anim">/home/ieg-admin/{currentPathArray.join('/')}</div>;

      default:
        return null; 
    }
  };

  const processCommand = (command) => {
    const cmdParts = command.trim().split(' ').map(part => part.toLowerCase());
    const baseCmd = cmdParts[0];

    const fsResponse = processFileSystem(cmdParts, command);
    if (fsResponse !== null) return fsResponse;

    switch (baseCmd) {
      case 'status':
        if (cmdParts[1] === '--goals') {
          return (
            <div className="render-anim">
              <div>[ HEDEF: İNGİLİZCE B2 SEVİYESİ - EYLÜL 2026 ]</div>
              <div style={{ color: '#008f11' }}>--------------------------------------------</div>
              <div>Mevcut Seviye : A2</div>
              <div>İlerleme      : <span style={{ color: '#fff' }}>[█████████░░░░░░░░░░░] %40</span></div>
              <div>Rutin         : English Grammar in Use & Reader at Work.</div>
            </div>
          );
        }
        return <div className="render-anim">Argüman hatası.</div>;

      case 'math':
        if (cmdParts[1] === '--transform') {
          if (cmdParts.length !== 4 || isNaN(cmdParts[2]) || isNaN(cmdParts[3])) return <div className="render-anim">Hatalı girdi.</div>;
          const x = parseFloat(cmdParts[2]);
          const y = parseFloat(cmdParts[3]);
          return (
            <div className="render-anim">
              <div>[ DOĞRUSAL DÖNÜŞÜM İŞLEMİ ]</div>
              <div>Girdi Vektörü : [{x}, {parseFloat(cmdParts[3])}]</div>
              <div style={{ color: '#008f11' }}>-----------------------------------</div>
              <div>Yeni Konum    : <span style={{ color: '#fff' }}>[{(2 * x) + (1 * y)}, {(-1 * x) + (1 * y)}]</span></div>
            </div>
          );
        }
        return <div className="render-anim">Argüman hatası.</div>;

      case 'analyze':
        if (cmdParts[1] === '--name') {
          if (cmdParts.length < 3) return <div className="render-anim">Argüman hatası. Kullanım: analyze --name [isim]</div>;
          const namePart = command.substring(command.indexOf('--name') + 6).trim().toUpperCase();
          let frekans = 0;
          for (let i = 0; i < namePart.length; i++) frekans += namePart.charCodeAt(i) * (i + 1); 
          const analizler = ["Mükemmel uyum.", "Hedefe odaklısın.", "Güçlü sezgi.", "Asenkron yapı.", "Doğrusal dönüştürücü.", "Güvenli kriz yönetimi."];
          return (
            <div className="render-anim">
              <div>Hedef: <span style={{ color: '#fff' }}>{namePart}</span> | Sonuç: <span style={{ color: '#00ff41' }}>{analizler[frekans % analizler.length]}</span></div>
            </div>
          );
        }
        return <div className="render-anim">Argüman hatası.</div>;

      case '': return ""; 
      default: return <div className="render-anim">Komut bulunamadı. Komutlar için 'help' yazın.</div>;
    }
  };

  const handleKeyDown = (e) => {
    if (e.key !== 'Enter' && e.key !== 'Tab' && e.key !== 'ArrowUp' && e.key !== 'ArrowDown' && e.key !== 'Shift') {
      playSound('type');
    }

    if (e.key === 'Tab') {
      e.preventDefault(); 
      // Otomatik tamamlama dizisine 'scan' komutunu da ekledim.
      const availableCommands = ['help', 'weather', 'scan', 'status --goals', 'math --transform', 'analyze --name', 'clear', 'ls', 'cd', 'cat', 'pwd'];
      const match = availableCommands.find(cmd => cmd.startsWith(currentInput.toLowerCase()));
      if (match) setCurrentInput(match);
      return;
    }

    if (e.key === 'ArrowUp') { e.preventDefault(); if (historyIndex < inputHistory.length - 1) { const newIndex = historyIndex + 1; setHistoryIndex(newIndex); setCurrentInput(inputHistory[newIndex]); } return; }
    if (e.key === 'ArrowDown') { e.preventDefault(); if (historyIndex > 0) { const newIndex = historyIndex - 1; setHistoryIndex(newIndex); setCurrentInput(inputHistory[newIndex]); } else if (historyIndex === 0) { setHistoryIndex(-1); setCurrentInput(''); } return; }

    if (e.key === 'Enter' && !isProcessing) {
      playSound('enter'); 
      const commandToRun = currentInput.trim();
      if (!commandToRun) return;

      const baseCmd = commandToRun.split(' ')[0].toLowerCase();
      
      setInputHistory(prev => [commandToRun, ...prev]);
      setHistoryIndex(-1);
      
      const displayPath = currentPathArray.length === 0 ? '~' : `~/${currentPathArray.join('/')}`;

      if (baseCmd === 'clear') { setHistory([]); setCurrentInput(''); return; }
      
      if (baseCmd === 'help') {
        setCurrentInput('');
        simulateHelpJoke(commandToRun, displayPath);
        return;
      }
      
      if (baseCmd === 'weather') {
        setCurrentInput('');
        fetchWeather(commandToRun, displayPath);
        return;
      }

      //  Ziyaretçiyi hackleme / tarama simülasyonunu başlatıyoruz
      if (baseCmd === 'scan') {
        setCurrentInput('');
        fetchIpData(commandToRun, displayPath);
        return;
      }

      const response = processCommand(commandToRun);
      setHistory([...history, { command: commandToRun, path: displayPath, output: response }]);
      setCurrentInput(''); 
    }
  };

  if (!hasStarted) {
    return (
      <div className="boot-screen" onClick={handleStart} style={{ cursor: 'pointer', backgroundColor: '#000', width: '100vw', height: '100vh', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
        <h2 className="render-anim" style={{ color: '#00ff41', textShadow: '0 0 10px #00ff41' }}>[ SİSTEMİ BAŞLATMAK İÇİN EKRANA TIKLAYIN ]</h2>
      </div>
    );
  }

  if (isBooting) {
    return (
      <>
        <MatrixRain />
        <div className="boot-screen">
          <div className="ascii-art">
{` ___  _____  ____ 
|_ _|| ____|/ ___|
 | | |  _| | |  _ 
 | | | |___| |_| |
|___||_____|\\____|`}
          </div>
          <p>{bootText}</p>
        </div>
      </>
    );
  }

  const currentPathString = currentPathArray.length === 0 ? '~' : `~/${currentPathArray.join('/')}`;

  return (
    <div onClick={handleContainerClick} style={{width: '100%', height: '100vh', cursor: 'text'}}>
      <MatrixRain />
      <div className="terminal-container">
        <div style={{ marginBottom: '20px' }}>
          <p>İEG-Terminal Çekirdek Sürüm v2.0.0 [Pseudo-OS Modülü Aktif]</p>
          <p>Sanal Dosya Sistemi yüklendi. Nereden başlayacağını bilmiyorsan <span style={{color: '#fff', fontWeight: 'bold'}}>'help'</span> yaz.</p>
        </div>
        <div>
          {history.map((item, index) => (
            <div key={index} style={{ marginBottom: '10px' }}>
              {item.command && (
                <div className="input-line">
                  <TerminalPrompt path={item.path} />
                  <span>{item.command}</span>
                </div>
              )}
              <div style={{ marginTop: '5px' }}>
                {item.output}
              </div>
            </div>
          ))}
        </div>
        <div className="input-line">
          <TerminalPrompt path={currentPathString} />
          <input 
            ref={inputRef}
            type="text" 
            className="terminal-input"
            value={currentInput}
            onChange={(e) => setCurrentInput(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={isProcessing} 
            autoFocus
          />
        </div>
        <div ref={bottomRef} />
      </div>
    </div>
  )
}

export default App