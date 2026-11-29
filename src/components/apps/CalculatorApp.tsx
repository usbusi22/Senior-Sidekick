import { useState } from "react";
import { Delete, Volume2 } from "lucide-react";
import { speakText } from "../../utils/speech";

interface CalculatorAppProps {
  textSize: "large" | "xlarge";
  onActivity: () => void;
}

type Operator = "+" | "−" | "×" | "÷";

function compute(a: number, b: number, op: Operator): number | null {
  switch (op) {
    case "+":
      return a + b;
    case "−":
      return a - b;
    case "×":
      return a * b;
    case "÷":
      return b === 0 ? null : a / b;
  }
}

function formatNumber(val: number): string {
  if (!Number.isFinite(val)) return "Error";
  const rounded = Math.round(val * 1e8) / 1e8;
  return String(rounded);
}

export function CalculatorApp({ textSize, onActivity }: CalculatorAppProps) {
  const [display, setDisplay] = useState("0");
  const [storedValue, setStoredValue] = useState<number | null>(null);
  const [operator, setOperator] = useState<Operator | null>(null);
  const [waitingForOperand, setWaitingForOperand] = useState(false);

  const isXL = textSize === "xlarge";

  const handleDigit = (digit: string) => {
    onActivity();
    if (display === "Error") {
      setDisplay(digit);
      setStoredValue(null);
      setOperator(null);
      setWaitingForOperand(false);
      return;
    }
    if (waitingForOperand) {
      setDisplay(digit);
      setWaitingForOperand(false);
    } else {
      setDisplay(display === "0" ? digit : `${display}${digit}`.slice(0, 12));
    }
  };

  const handleDecimal = () => {
    onActivity();
    if (waitingForOperand || display === "Error") {
      setDisplay("0.");
      setWaitingForOperand(false);
      return;
    }
    if (!display.includes(".")) {
      setDisplay(`${display}.`);
    }
  };

  const handleClear = () => {
    onActivity();
    setDisplay("0");
    setStoredValue(null);
    setOperator(null);
    setWaitingForOperand(false);
  };

  const handleBackspace = () => {
    onActivity();
    if (waitingForOperand || display === "Error") {
      setDisplay("0");
      setWaitingForOperand(false);
      return;
    }
    setDisplay(display.length > 1 ? display.slice(0, -1) : "0");
  };

  const handleOperator = (nextOp: Operator) => {
    onActivity();
    const inputVal = Number.parseFloat(display);
    if (!Number.isFinite(inputVal)) {
      handleClear();
      return;
    }

    if (storedValue === null) {
      setStoredValue(inputVal);
    } else if (operator && !waitingForOperand) {
      const result = compute(storedValue, inputVal, operator);
      if (result === null) {
        setDisplay("Error");
        setStoredValue(null);
        setOperator(null);
        setWaitingForOperand(true);
        return;
      }
      const formatted = formatNumber(result);
      setDisplay(formatted);
      setStoredValue(result);
    }

    setOperator(nextOp);
    setWaitingForOperand(true);
  };

  const handleEquals = () => {
    onActivity();
    if (storedValue === null || !operator) return;
    const inputVal = Number.parseFloat(display);
    if (!Number.isFinite(inputVal)) return;

    const result = compute(storedValue, inputVal, operator);
    if (result === null) {
      setDisplay("Error");
    } else {
      setDisplay(formatNumber(result));
    }
    setStoredValue(null);
    setOperator(null);
    setWaitingForOperand(true);
  };

  const expressionLabel =
    storedValue !== null && operator
      ? `${formatNumber(storedValue)} ${operator}`
      : "";

  const digitBtnClass =
    "min-h-[58px] rounded-2xl bg-[#FFFFFF] dark:bg-[#1B222D] hc:bg-[#000000] border border-[#D5DAE2] dark:border-[#2B3442] hc:border-2 hc:border-[#FFFFFF] text-[#141923] dark:text-[#F3F5F8] hc:text-[#FFFFFF] font-mono-tabular font-extrabold text-2xl flex items-center justify-center active:scale-[0.96] transition-transform";

  const opBtnClass = (op: Operator) =>
    `min-h-[58px] rounded-2xl font-mono-tabular font-extrabold text-2xl flex items-center justify-center active:scale-[0.96] transition-transform ${
      operator === op && waitingForOperand
        ? "bg-[#1D4ED8] hc:bg-[#FACC15] text-white hc:text-[#000000] hc:border-2 hc:border-[#FFFFFF]"
        : "bg-[#E8EEF9] dark:bg-[#1E2E4A] hc:bg-[#000000] border border-[#C3D4F2] dark:border-[#2F4670] hc:border-2 hc:border-[#38BDF8] text-[#1D4ED8] dark:text-[#93C5FD] hc:text-[#38BDF8]"
    }`;

  return (
    <div className="flex flex-col h-full bg-[#F7F6F2] dark:bg-[#11151C] hc:bg-[#000000] p-4 gap-3.5">
      {/* Extra-Large Tabular Display */}
      <div className="p-4 rounded-2xl bg-[#FFFFFF] dark:bg-[#1B222D] hc:bg-[#000000] border border-[#D5DAE2] dark:border-[#2B3442] hc:border-2 hc:border-[#FFFFFF] flex flex-col justify-between min-h-[108px]">
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => {
              onActivity();
              speakText(display === "Error" ? "Cannot divide by zero" : display);
            }}
            aria-label="Read calculator result aloud"
            className="min-h-[36px] px-2.5 rounded-lg bg-[#EFECE6] dark:bg-[#232B38] hc:bg-[#000000] hc:border hc:border-[#FFFFFF] text-xs font-bold text-[#141923] dark:text-[#F3F5F8] hc:text-[#FFFFFF] flex items-center gap-1.5"
          >
            <Volume2 className="w-4 h-4" />
            <span>Speak</span>
          </button>
          <span className="font-mono-tabular text-sm font-bold text-[#4B5565] dark:text-[#94A3B8] hc:text-[#FEF08A]">
            {expressionLabel}
          </span>
        </div>

        <p
          role="status"
          aria-live="polite"
          className={`text-right font-mono-tabular font-extrabold tracking-tight text-[#141923] dark:text-[#F3F5F8] hc:text-[#FFFFFF] truncate mt-1 ${
            isXL ? "text-5xl" : "text-4xl"
          }`}
        >
          {display}
        </p>
      </div>

      {/* Giant High-Contrast Tactile Keypad */}
      <div className="flex-1 grid grid-cols-4 gap-2.5">
        <button
          type="button"
          onClick={handleClear}
          className="col-span-2 min-h-[58px] rounded-2xl bg-[#FEE2E2] dark:bg-[#3A171C] hc:bg-[#FF6B6B] border border-[#FECACA] dark:border-[#7F1D1D] hc:border-2 hc:border-[#FFFFFF] text-[#B91C1C] dark:text-[#FCA5A5] hc:text-[#000000] font-extrabold text-xl active:scale-[0.96] transition-transform"
        >
          Clear
        </button>
        <button
          type="button"
          onClick={handleBackspace}
          aria-label="Backspace"
          className="min-h-[58px] rounded-2xl bg-[#EFECE6] dark:bg-[#232B38] hc:bg-[#000000] border border-[#D5DAE2] dark:border-[#334155] hc:border-2 hc:border-[#FFFFFF] text-[#141923] dark:text-[#F3F5F8] hc:text-[#FFFFFF] flex items-center justify-center active:scale-[0.96] transition-transform"
        >
          <Delete className="w-6 h-6" />
        </button>
        <button
          type="button"
          onClick={() => handleOperator("÷")}
          aria-label="Divide"
          className={opBtnClass("÷")}
        >
          ÷
        </button>

        {["7", "8", "9"].map((d) => (
          <button
            key={d}
            type="button"
            onClick={() => handleDigit(d)}
            className={digitBtnClass}
          >
            {d}
          </button>
        ))}
        <button
          type="button"
          onClick={() => handleOperator("×")}
          aria-label="Multiply"
          className={opBtnClass("×")}
        >
          ×
        </button>

        {["4", "5", "6"].map((d) => (
          <button
            key={d}
            type="button"
            onClick={() => handleDigit(d)}
            className={digitBtnClass}
          >
            {d}
          </button>
        ))}
        <button
          type="button"
          onClick={() => handleOperator("−")}
          aria-label="Subtract"
          className={opBtnClass("−")}
        >
          −
        </button>

        {["1", "2", "3"].map((d) => (
          <button
            key={d}
            type="button"
            onClick={() => handleDigit(d)}
            className={digitBtnClass}
          >
            {d}
          </button>
        ))}
        <button
          type="button"
          onClick={() => handleOperator("+")}
          aria-label="Add"
          className={opBtnClass("+")}
        >
          +
        </button>

        <button
          type="button"
          onClick={() => handleDigit("0")}
          className={`col-span-2 ${digitBtnClass}`}
        >
          0
        </button>
        <button
          type="button"
          onClick={handleDecimal}
          aria-label="Decimal point"
          className={digitBtnClass}
        >
          .
        </button>
        <button
          type="button"
          onClick={handleEquals}
          aria-label="Equals"
          className="min-h-[58px] rounded-2xl bg-[#15803D] hc:bg-[#4ADE80] text-white hc:text-[#000000] hc:border-2 hc:border-[#FFFFFF] font-mono-tabular font-extrabold text-3xl flex items-center justify-center active:scale-[0.96] transition-transform"
        >
          =
        </button>
      </div>
    </div>
  );
}
