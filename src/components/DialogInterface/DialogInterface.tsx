import { useState, useEffect, useMemo } from "react";
import './DialogInterface.css';

export interface DialogProps {
    name: string | undefined;
    texts: string[];
    onClose: () => void;
    options?: string[];
}

const BASE_CHAR_DELAY = 34;
const FAST_MULTIPLIER = 0.0125;

const getCharDelay = (char: string): number => {
    if (char === "." || char === "!" || char === "?") return 280;
    if (char === "," || char === ";" || char === ":") return 160;
    if (char === " ") return 24;
    return BASE_CHAR_DELAY;
};

export const DialogInterface: React.FC<DialogProps> = ({
    name,
    texts,
    onClose,
    options
}) => {
    const [currentTextIndex, setCurrentTextIndex] = useState(0);
    const [displayedText, setDisplayedText] = useState("");
    const [isAccelerating, setIsAccelerating] = useState(false);

    const fullText = useMemo(() => texts[currentTextIndex] ?? "", [texts, currentTextIndex]);
    const isTypingDone = displayedText.length >= fullText.length;

    // Reset quand on change de phrase
    useEffect(() => {
        setDisplayedText("");
    }, [fullText]);

    // Effet machine à écrire avec délai variable (ponctuation + accélération)
    useEffect(() => {
        if (isTypingDone) return;

        const nextIndex = displayedText.length;
        const nextChar = fullText[nextIndex] ?? "";
        const baseDelay = getCharDelay(nextChar);
        const appliedDelay = isAccelerating
            ? Math.max(10, Math.floor(baseDelay * FAST_MULTIPLIER))
            : baseDelay;

        const timer = window.setTimeout(() => {
            setDisplayedText(fullText.slice(0, nextIndex + 1));
        }, appliedDelay);

        return () => window.clearTimeout(timer);
    }, [displayedText, fullText, isTypingDone, isAccelerating]);

    useEffect(() => {
        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key !== "Enter") return;

            // Pendant l'écriture: Enter accélère tant qu'elle est maintenue
            if (!isTypingDone) {
                setIsAccelerating(true);
                return;
            }

            // Une fois la phrase terminée: Enter avance (une seule fois par appui)
            if (!event.repeat) {
                if (currentTextIndex < texts.length - 1) {
                    setCurrentTextIndex((prev) => prev + 1);
                } else {
                    onClose();
                }
            }
        };

        const handleKeyUp = (event: KeyboardEvent) => {
            if (event.key === "Enter") {
                setIsAccelerating(false);
            }
        };

        window.addEventListener("keydown", handleKeyDown);
        window.addEventListener("keyup", handleKeyUp);

        return () => {
            window.removeEventListener("keydown", handleKeyDown);
            window.removeEventListener("keyup", handleKeyUp);
        };
    }, [isTypingDone, currentTextIndex, texts.length, onClose]);

    return (
        <div className="dialog-interface">
            <div className="character-name">{name}</div>
            <div className="dialog-text">{displayedText}</div>
            {options && (
                <div className="dialog-options">
                    {options.map((option, index) => (
                        <button key={index} className="dialog-option-button">{option}</button>
                    ))}
                </div>
            )}
        </div>
    );
};

