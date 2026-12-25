// El de la mesa lleva los ids que usan las animaciones para saber de dónde salen las cartas
export function Crupier({cartas, enMesa = false}) {
  const accesibilidad = enMesa
    ? {role: 'img', 'aria-label': 'El crupier: un señor canoso con gafas y traje azul que reparte las cartas'}
    : {'aria-hidden': true};
  return (
    <svg className="crupier" viewBox="0 0 220 180" {...accesibilidad}>
      <ellipse cx="112" cy="98" rx="100" ry="92" fill="#b8375a"/>
      {/* traje, camisa y corbata */}
      <path fill="#263a75" d="M22 180C24 142 50 128 86 114H138C174 128 198 142 202 180Z"/>
      <path fill="#1b2a58" d="M138 114C174 128 198 142 202 180H164C164 150 154 130 138 114Z"/>
      <path fill="#fff" d="M86 110L112 172 138 110Z"/>
      <path fill="#d9e2f2" d="M112 172L138 110 126 112 112 130Z"/>
      <path fill="#5b3a8c" d="M105 124h14l-3 10 6 32-10 14-10-14 6-32z"/>
      <path fill="#46296f" d="M112 134h4l6 32-10 14z"/>
      <path fill="#1b2a58" d="M86 110L70 126 80 138 74 144 110 180 112 172ZM138 110L154 126 144 138 150 144 114 180 112 172Z"/>
      <circle cx="75" cy="136" r="3.6" fill="#fff" stroke="#e0b040" strokeWidth="1.8"/>
      {/* cuello y cabeza */}
      <path fill="#d99a78" d="M94 88h36v24L112 128 94 112Z"/>
      <path fill="#fff" d="M92 104L84 112 100 130 112 124ZM132 104L140 112 124 130 112 124Z"/>
      <ellipse cx="77" cy="66" rx="7" ry="11" fill="#e2a583"/><ellipse cx="147" cy="66" rx="7" ry="11" fill="#cf8f6d"/>
      <path fill="#f0bd9c" d="M80 48C80 18 144 18 144 48V72C144 96 128 111 112 111S80 96 80 72Z"/>
      <path fill="#e2a583" d="M144 48V72C144 96 128 111 112 111 126 104 135 90 136 70V34Z"/>
      {/* pelo canoso con raya al lado y entradas */}
      <path fill="#b9bec6" d="M76 60C68 26 84 7 114 7 142 7 156 26 148 60L143 58C144 46 141 38 134 32 122 33 106 31 94 24 87 32 82 42 81 58Z"/>
      <path fill="#e3e6ea" d="M94 24C100 12 124 8 138 20 128 16 112 18 104 27ZM77 54C74 36 78 24 88 16 82 28 81 40 81 56Z"/>
      <path fill="none" stroke="#949aa5" strokeWidth="1.6" strokeLinecap="round" d="M104 27C114 20 128 20 138 28M147 54C148 42 146 34 141 28"/>
      {/* arrugas, cejas, ojos y gafas */}
      <path fill="none" stroke="#cf8f6d" strokeWidth="1.6" strokeLinecap="round" d="M98 42Q112 39 126 42M101 47Q112 45 123 47M88 80Q86 86 90 92M136 80Q138 86 134 92"/>
      <path fill="none" stroke="#8f959f" strokeWidth="4" strokeLinecap="round" d="M88 55Q96 50 105 54M119 54Q128 50 136 55"/>
      <g className="ojos"><ellipse cx="97" cy="66" rx="5" ry="3.8" fill="#fff"/><ellipse cx="127" cy="66" rx="5" ry="3.8" fill="#fff"/><circle cx="98" cy="66" r="2.7" fill="#3a2a20"/><circle cx="126" cy="66" r="2.7" fill="#3a2a20"/></g>
      <path fill="none" stroke="#d08f6e" strokeWidth="1.5" strokeLinecap="round" d="M91 77Q97 80 102 77M122 77Q127 80 133 77"/>
      <g fill="#ffffff30" stroke="#2b2f3a" strokeWidth="2.2"><rect x="85" y="58" width="23" height="16" rx="4"/><rect x="116" y="58" width="23" height="16" rx="4"/></g>
      <path fill="none" stroke="#2b2f3a" strokeWidth="2.2" d="M108 64Q112 61 116 64M85 63L77 62M139 63L147 62"/>
      <path fill="#dd9a78" d="M109 66C108 76 103 80 104 85 107 90 117 90 120 85 121 80 116 76 115 66Z"/>
      <path fill="#f3c6a8" d="M110 68C110 76 107 80 108 83 111 84 112 76 112 68Z"/>
      <path fill="#fff" stroke="#a4523f" strokeWidth="2" strokeLinejoin="round" d="M98 94Q112 99 126 94 121 103 112 103T98 94Z"/>
      {/* mano izquierda con el mazo */}
      <path fill="#2f468a" d="M20 180C20 158 30 148 44 146L62 180Z"/>
      <path fill="#fff" d="M36 180L40 158 66 164 64 180Z"/>
      <g id={enMesa ? 'mazo' : undefined}>
        <rect x="34" y="112" width="38" height="54" rx="5" fill="#d9cfc0" transform="rotate(-10 53 139) translate(-4 3)"/>
        <rect x="34" y="112" width="38" height="54" rx="5" fill="url(#dorso)" stroke="#fffaf2" strokeWidth="3" transform="rotate(-10 53 139)"/>
        <rect x="39" y="128" width="28" height="19" rx="5" fill="#fffaf2"/>
        <text className="cuantas" x="53" y="143">{cartas}</text>
      </g>
      <path fill="#f0bd9c" d="M36 180C30 168 32 158 38 154 44 152 47 158 45 163L66 158C74 157 75 165 68 167 76 168 74 176 67 176L66 180Z"/>
      {/* brazo que reparte */}
      <g id={enMesa ? 'brazo' : undefined}>
        <path fill="#2f468a" d="M204 180C202 160 190 148 174 148L150 156 156 180Z"/>
        <path fill="#fff" d="M146 156L156 152 164 180H150Z"/>
        <path fill="#f0bd9c" d="M152 156C140 150 130 152 122 158 116 162 119 168 125 166L132 164 120 170C116 174 120 179 126 177L152 180Z"/>
      </g>
    </svg>
  );
}

// Dorso de los naipes del mazo, compartido por todos los crupieres
export function TramaDorso() {
  return (
    <svg width="0" height="0" style={{position: 'absolute'}} aria-hidden="true">
      <pattern id="dorso" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <path fill="#64102a" d="M0 0h6v6H0z"/>
        <path fill="#c8963c" d="M0 0h1.8v6H0z"/>
      </pattern>
    </svg>
  );
}
