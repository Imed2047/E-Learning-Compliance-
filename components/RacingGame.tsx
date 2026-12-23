import React, { useEffect } from 'react';

interface RacingGameProps {
  onClose: () => void;
}

// Le jeu est une page autonome (public/jeu/index.html) : l'iframe isole ses styles et ses raccourcis clavier.
const RacingGame: React.FC<RacingGameProps> = ({ onClose }) => {
  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  return (
    <div role="dialog" aria-modal="true" aria-label="Jeu de course" className="fixed inset-0 z-50 flex flex-col bg-slate-900">
      <div className="flex items-center justify-between gap-4 px-4 py-2 bg-white">
        <span className="font-semibold text-slate-800">Pause jeu</span>
        <button
          onClick={onClose}
          className="px-4 py-2 text-sm font-medium text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
        >
          Retour à la formation
        </button>
      </div>
      <iframe
        src="jeu/index.html"
        title="Grand Prix de la Corniche"
        className="flex-1 w-full border-0"
        allow="autoplay"
        onLoad={e => e.currentTarget.contentWindow?.focus()}
      />
    </div>
  );
};

export default RacingGame;
