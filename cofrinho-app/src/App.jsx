import React, { useState, useEffect, useRef } from 'react';
import { PiggyBank, DollarSign } from 'lucide-react';
// As importações de arquivos CSS e componentes foram removidas para evitar erros de resolução de caminho.

const __app_id = typeof window.__app_id !== 'undefined' ? window.__app_id : 'default-app-id';

// =========================================================
// 1. ESTILOS CSS (INCLUÍDOS NO JS PARA COMPILAÇÃO)
// =========================================================
const customStyles = `
/* RESET GLOBAL FORÇADO */
body, html, #root {
    margin: 0;
    padding: 0;
    width: 100%;
    min-height: 100vh;
    background-color: #f3f4f6;
}

/* CLASSES E KEYFRAMES ESSENCIAIS PARA ANIMAÇÃO */
@keyframes coinEntry {
  0% {
    opacity: 0;
    transform: translate(0, -100px) rotate(0deg) scale(0.5); 
  }
  40% {
    opacity: 1;
    transform: translate(calc(var(--target-x) * 0.3), 100px) rotate(360deg) scale(1);
    animation-timing-function: cubic-bezier(0.5, 0, 1, 1);
  }
  85% {
    transform: translate(var(--target-x), 330px) rotate(680deg) scale(1.05); 
    animation-timing-function: cubic-bezier(0, 0, 0.5, 1);
  }
  100% {
    opacity: 1;
    transform: translate(var(--target-x), 320px) rotate(720deg) scale(1); 
  }
}

.coin-animate {
  animation: coinEntry 0.8s ease-out forwards; 
  position: absolute;
  top: 0; 
  left: 50%;
  margin-left: -15px; 
  z-index: 50;
  --target-x: 0; 
}

@keyframes coinExit {
  0% {
    opacity: 1;
  }
  100% {
    opacity: 0;
    transform: translate(calc(-50% + 200px), 400px) rotate(720deg) scale(0.2); 
  }
}

.coin-exit-animate {
  animation: coinExit 0.8s ease-in forwards;
  position: absolute;
  left: 50%;
  z-index: 60;
}

/* CLASSES DE ESTILO SIMPLIFICADAS */
.app-container {
    min-height: 100vh;
    background-color: #f3f4f6; /* Cor de fundo principal */
    padding: 32px; /* Espaçamento interno */
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    font-family: sans-serif;
    position: relative;
    width: 100%; 
    box-sizing: border-box; 
}

.jar-container {
    position: relative;
    width: 320px; /* Largura fixa do pote */
    height: 384px; /* Altura fixa do pote */
    background-color: white;
    border-top-left-radius: 9999px; 
    border-top-right-radius: 9999px;
    border-bottom-left-radius: 12px; 
    border-bottom-right-radius: 12px;
    box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04); 
    border: 4px solid #d1d5db; 
    display: flex;
    flex-direction: column;
    align-items: center;
    padding: 16px; 
    margin-bottom: 40px; 
    overflow: hidden;
}

.coin-label-input {
    font-size: 18px; 
    font-weight: 600; 
    color: #374151; 
    width: 100%;
    text-align: center;
    background-color: transparent;
    outline: none;
    border: none; /* Garante que não haja bordas inesperadas */
}

.button-base {
    padding: 12px; 
    width: 50%;
    font-weight: bold;
    border-radius: 8px; 
    box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -2px rgba(0, 0, 0, 0.06); 
    transition: all 0.3s;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    border: none; /* Garante que não haja bordas padrão */
}

.button-base:hover {
    transform: scale(1.02);
}

.button-base:active {
    transform: scale(0.95);
}

.button-base:disabled {
    opacity: 0.5;
    cursor: not-allowed;
    transform: none;
}
`;


// =========================================================
// 2. COMPONENTES VISUAIS PARA AS MOEDAS (CONSOLIDADOS)
// =========================================================

const AccumulatedCoin = ({ id, horizontalOffset, bottomPosition, zIndex, rotation, depthZ, scale }) => {
  return (
    <div
      key={id}
      style={{
        position: 'absolute',
        width: '24px', 
        height: '24px', 
        borderRadius: '50%',
        backgroundColor: '#f59e0b', 
        border: '2px solid #b45309', 
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: '12px', 
        fontWeight: 'bold',
        color: '#854d0e', 
        transition: 'all 0.3s',
        left: '50%',
        bottom: `${bottomPosition}px`, 
        transform: `translate3d(calc(-50% + ${horizontalOffset}px), 0, ${depthZ}px) rotateX(5deg) rotateZ(${rotation}deg) scale(${scale})`, 
        zIndex: zIndex,
        opacity: 1, 
        boxShadow: '0 0 3px rgba(255, 215, 0, 0.5), 0 1px 3px rgba(0, 0, 0, 0.3)',
      }}
    >
      <DollarSign size={14} style={{ color: '#854d0e' }}/>
    </div>
  );
};


const AnimatingCoin = ({ id, delay, horizontalOffset }) => {
  return (
    <div
      key={id}
      className="coin-animate"
      style={{
        width: '24px', 
        height: '24px', 
        borderRadius: '50%',
        backgroundColor: '#f59e0b', 
        border: '2px solid #b45309', 
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: '12px', 
        fontWeight: 'bold',
        color: '#854d0e', 
        boxShadow: '0 0 5px rgba(255, 215, 0, 0.8), 0 3px 6px rgba(0, 0, 0, 0.3)',
        animationDelay: `${delay}ms`,
        '--target-x': `${horizontalOffset}px`, 
      }}
    >
      <DollarSign size={14} style={{ color: '#854d0e' }}/>
    </div>
  );
};

const WithdrawingCoin = ({ coin }) => {
    return (
        <div
            key={coin.id}
            className="coin-exit-animate"
            style={{
                width: '24px', 
                height: '24px', 
                borderRadius: '50%',
                backgroundColor: '#f59e0b', 
                border: '2px solid #b45309', 
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '12px', 
                fontWeight: 'bold',
                color: '#854d0e', 
                boxShadow: '0 0 3px rgba(255, 215, 0, 0.5), 0 1px 3px rgba(0, 0, 0, 0.3)',
                left: '50%',
                bottom: `${coin.bottomPosition}px`, 
                transform: `translate3d(calc(-50% + ${coin.horizontalOffset}px), 0, ${coin.depthZ}px) rotateX(5deg) rotateZ(${coin.rotation}deg) scale(${coin.scale})`, 
                zIndex: coin.zIndex, 
            }}
        >
            <DollarSign size={14} style={{ color: '#854d0e' }}/>
        </div>
    );
};


// =========================================================
// 3. COMPONENTE PRINCIPAL (LÓGICA JS + RENDERIZAÇÃO JSX)
// =========================================================
const App = () => {
  
  // GESTÃO DE ESTADO E VARIÁVEIS
  const [coinCount, setCoinCount] = useState(0);
  const [jarLabel, setJarLabel] = useState('Meu Cofrinho');
  const [animatingCoins, setAnimatingCoins] = useState([]);
  const [focusedLabel, setFocusedLabel] = useState('Meu Cofrinho');
  
  const [accumulatedCoins, setAccumulatedCoins] = useState([]);
  const [depositMessage, setDepositMessage] = useState(null);
  
  const [withdrawingCoin, setWithdrawingCoin] = useState(null); 

  const depositTimestampsRef = useRef([]); 
  const DEPOSIT_LIMIT = 15;
  const TIME_WINDOW_MS = 10000;

  // LÓGICA DE INTERAÇÃO (DEPÓSITO/RETIRADA)
  const handleDeposit = () => {
    if (withdrawingCoin) return; 
    
    const now = Date.now();
    depositTimestampsRef.current = depositTimestampsRef.current.filter(
        timestamp => now - timestamp < TIME_WINDOW_MS
    );

    if (depositTimestampsRef.current.length >= DEPOSIT_LIMIT) {
        setDepositMessage(`Limite de ${DEPOSIT_LIMIT} moedas a cada 10 segundos atingido!`);
        setTimeout(() => setDepositMessage(null), 3000);
        return;
    }

    depositTimestampsRef.current.push(now);
    
    const amount = 1;
    
    const randomOffset = Math.floor(Math.random() * 121) - 60;
    const newCoin = {
        id: Date.now(),
        delay: 0,
        horizontalOffset: randomOffset,
    };
    
    setAnimatingCoins([newCoin]);

    const totalAnimationDuration = 800 + 50; 
    
    setTimeout(() => {
        setCoinCount(prev => prev + amount); 
        
        setAccumulatedCoins(prev => {
            
            const COIN_THICKNESS = 3;
            const BASE_OFFSET = 4;
            
            const stackHeight = prev.length * COIN_THICKNESS;
            let bottomPos = BASE_OFFSET + stackHeight;
            
            const settlingOffset = Math.random() * 1.0; 
            bottomPos -= settlingOffset; 

            
            const finalHorizontalOffset = newCoin.horizontalOffset + (Math.random() * 6 - 3); 
            
            const randomRotation = Math.floor(Math.random() * 10) - 5; 
            
            const randomDepthZ = Math.floor(Math.random() * 21) - 10;
            const scaleFactor = 1 - (randomDepthZ * 0.015);
            
            const currentTotalCoins = prev.length + amount; 
            const zIndex = 100 + currentTotalCoins - randomDepthZ; 
            
            return [
                ...prev,
                {
                    id: newCoin.id,
                    horizontalOffset: finalHorizontalOffset,
                    zIndex: zIndex,
                    bottomPosition: bottomPos, 
                    rotation: randomRotation, 
                    depthZ: randomDepthZ, 
                    scale: scaleFactor, 
                }
            ];
        });
        
        setAnimatingCoins([]); 
    }, totalAnimationDuration);
  };

  const handleWithdrawal = () => {
      if (coinCount > 0 && !withdrawingCoin) {
          
          const coinToWithdraw = accumulatedCoins[accumulatedCoins.length - 1];
          if (!coinToWithdraw) return;

          setWithdrawingCoin(coinToWithdraw);
          
          setDepositMessage("1 moeda saindo...");

          const animationDuration = 800;
          
          setTimeout(() => {
              setAccumulatedCoins(prev => prev.slice(0, -1));
              
              setCoinCount(prev => prev - 1);
              
              setWithdrawingCoin(null);
              setDepositMessage(null);
          }, animationDuration);
          
      } else if (coinCount === 0) {
          setDepositMessage("O cofrinho está vazio!");
          setTimeout(() => setDepositMessage(null), 1500);
      }
  };

  const saveLabel = () => {
    if (focusedLabel.trim()) {
      setJarLabel(focusedLabel.trim());
    }
  }

  // RENDERIZAÇÃO PRINCIPAL (JSX)
  return (
    <>
      {/* INJEÇÃO DO CSS DE ANIMAÇÃO e ESTILOS BASE */}
      <style dangerouslySetInnerHTML={{ __html: customStyles }} />

      <div className="app-container">
        
        {depositMessage && (
            <div 
                style={{
                    position: 'absolute',
                    top: '16px', 
                    left: '50%',
                    transform: 'translateX(-50%)',
                    padding: '12px',
                    borderRadius: '8px', 
                    boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)', 
                    zIndex: 50,
                    textAlign: 'center',
                    fontWeight: '500', 
                    color: 'white',
                    backgroundColor: depositMessage.includes('saindo') ? '#ef4444' : depositMessage.includes('vazio') || depositMessage.includes('Erro') || depositMessage.includes('Limite') ? '#f59e0b' : '#10b981',
                }}
            >
                {depositMessage}
            </div>
        )}

        <h1 style={{ fontSize: '36px', fontWeight: '800', color: '#1d4ed8', marginBottom: '32px', letterSpacing: '-0.025em' }}>
          Cofrinho Digital
        </h1>

        <div 
          className="jar-container"
          style={{ perspective: '500px', transformStyle: 'preserve-3d' }} 
        >
          
          <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', backgroundColor: 'rgba(219, 234, 254, 0.5)', backdropFilter: 'blur(3px)' }}></div>
          
          <div style={{ position: 'absolute', top: '25%', left: '50%', transform: 'translateX(-50%)', padding: '8px', backgroundColor: 'rgba(255, 255, 255, 0.9)', backdropFilter: 'blur(3px)', borderRadius: '8px', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)', border: '2px solid #60a5fa', zIndex: 10, width: '75%', textAlign: 'center' }}>
            <input
              type="text"
              value={focusedLabel}
              onChange={(e) => setFocusedLabel(e.target.value)}
              onBlur={saveLabel}
              maxLength={25}
              className="coin-label-input"
              placeholder="Nome do Cofrinho"
              aria-label="Etiqueta do Cofrinho"
            />
          </div>

          {accumulatedCoins.map(coin => (
            <AccumulatedCoin 
              key={coin.id} 
              id={coin.id} 
              horizontalOffset={coin.horizontalOffset} 
              bottomPosition={coin.bottomPosition}
              zIndex={coin.zIndex}
              rotation={coin.rotation} 
              depthZ={coin.depthZ} 
              scale={coin.scale} 
            />
          ))}
          
          {withdrawingCoin && <WithdrawingCoin coin={withdrawingCoin} />}

          {animatingCoins.map(coin => (
            <AnimatingCoin 
              key={coin.id} 
              id={coin.id} 
              delay={coin.delay} 
              horizontalOffset={coin.horizontalOffset} 
            />
          ))}

          <div style={{ position: 'absolute', top: '50%', width: '100%', padding: '16px', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <div style={{ textAlign: 'center' }}>
              <PiggyBank size={48} style={{ color: '#3b82f6', marginBottom: '8px', margin: '0 auto' }}/>
              <p style={{ fontSize: '20px', fontWeight: 'bold', color: '#4b5563' }}>
                Total: <span style={{ color: '#059669' }}>R$ {coinCount}.00</span>
              </p>
              <p style={{ fontSize: '14px', color: '#6b7280' }}>
                ({coinCount} moedas)
              </p>
            </div>
          </div>
          
          <div style={{ position: 'absolute', bottom: 0, width: '100%', height: '16px', backgroundColor: 'rgba(191, 219, 254, 0.6)', borderRadius: '0 0 12px 12px', zIndex: 30, borderTop: '1px solid #93c5fd' }}></div>
        </div>

        <div style={{ display: 'flex', gap: '16px', width: '100%', maxWidth: '448px', justifyContent: 'center' }}>
          <button
            onClick={handleWithdrawal}
            disabled={coinCount === 0 || animatingCoins.length > 0 || withdrawingCoin} 
            className="button-base"
            style={{ backgroundColor: '#ef4444', color: 'white' }}
          >
            -1 moeda
          </button>
          <button
            onClick={handleDeposit}
            disabled={animatingCoins.length > 0 || withdrawingCoin}
            className="button-base"
            style={{ backgroundColor: '#10b981', color: 'white' }}
          >
            +1 moeda
          </button>
        </div>
        
        <p style={{ marginTop: '16px', fontSize: '12px', color: '#6b7280' }}>
          Etiqueta atual do cofrinho: <span style={{ fontWeight: '500', color: '#2563eb' }}>{jarLabel}</span>
        </p>

      </div>
    </>
  );
};

export default App;
