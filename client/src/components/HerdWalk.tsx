/* client/src/components/HerdWalk.tsx
 *
 * "When you hear hoofbeats, think horses ... but sometimes, it's a Zebra."
 * A small herd of horses trots across under the quote; the zebra among them
 * stops, looks at the viewer, then trots to catch up. Plays once when the
 * strip scrolls into view. 9s, so it carries a pause / replay control
 * (WCAG 2.2.2). Decorative for screen readers.
 * Static default (no JS, reduced motion, tier C): the herd stands centred and
 * the zebra faces the viewer.
 */
import { useEffect, useRef, useState } from "react";
import { Pause, Play, RotateCcw } from "lucide-react";
import { useMotionOK } from "@/hooks/useMotionOK";

const SVG = {"horse1": "<svg viewBox=\"0 0 160 120\" xmlns=\"http://www.w3.org/2000/svg\" focusable=\"false\"><defs><clipPath id=\"zh1-b\"><path d=\"M46 54 C44 42 56 36 76 36 C92 36 102 37 109 42 C113 34 118 26 123 19 C126 15 132 15 135 19 L137 24 C131 34 124 44 119 54 C117 64 108 72 94 73 C84 74 70 74 62 73 C52 72 47 64 46 54 Z\"/></clipPath></defs><g transform=\"translate(97 62)\"><g class=\"leg fl\"><clipPath id=\"zh1-lfl\"><path d=\"M-5 0 C-5 8 -3.2 14 -3 22 L-3 41 L3 41 L3 22 C3.2 14 5 8 5 0 Z\"/></clipPath><path d=\"M-5 0 C-5 8 -3.2 14 -3 22 L-3 41 L3 41 L3 22 C3.2 14 5 8 5 0 Z\" fill=\"#8E7058\"/><g clip-path=\"url(#zh1-lfl)\"></g><rect x=\"-3.4\" y=\"40\" width=\"6.8\" height=\"6\" rx=\"2\" fill=\"#3D3733\"/></g></g><g transform=\"translate(57 62)\"><g class=\"leg bl\"><clipPath id=\"zh1-lbl\"><path d=\"M-6 0 C-6 8 -3.2 14 -3 22 L-3 41 L3 41 L3 22 C3.2 14 6 8 6 0 Z\"/></clipPath><path d=\"M-6 0 C-6 8 -3.2 14 -3 22 L-3 41 L3 41 L3 22 C3.2 14 6 8 6 0 Z\" fill=\"#8E7058\"/><g clip-path=\"url(#zh1-lbl)\"></g><rect x=\"-3.4\" y=\"40\" width=\"6.8\" height=\"6\" rx=\"2\" fill=\"#3D3733\"/></g></g><g transform=\"translate(105 62)\"><g class=\"leg fr\"><clipPath id=\"zh1-lfr\"><path d=\"M-5 0 C-5 8 -3.2 14 -3 22 L-3 41 L3 41 L3 22 C3.2 14 5 8 5 0 Z\"/></clipPath><path d=\"M-5 0 C-5 8 -3.2 14 -3 22 L-3 41 L3 41 L3 22 C3.2 14 5 8 5 0 Z\" fill=\"#A9876A\" stroke=\"#3D3733\" stroke-width=\"1\"/><g clip-path=\"url(#zh1-lfr)\"><rect x=\"-6\" y=\"31\" width=\"12\" height=\"10\" fill=\"#F4EFE6\"/></g><rect x=\"-3.4\" y=\"40\" width=\"6.8\" height=\"6\" rx=\"2\" fill=\"#3D3733\"/></g></g><g transform=\"translate(64 62)\"><g class=\"leg br\"><clipPath id=\"zh1-lbr\"><path d=\"M-6 0 C-6 8 -3.2 14 -3 22 L-3 41 L3 41 L3 22 C3.2 14 6 8 6 0 Z\"/></clipPath><path d=\"M-6 0 C-6 8 -3.2 14 -3 22 L-3 41 L3 41 L3 22 C3.2 14 6 8 6 0 Z\" fill=\"#A9876A\" stroke=\"#3D3733\" stroke-width=\"1\"/><g clip-path=\"url(#zh1-lbr)\"><rect x=\"-6\" y=\"31\" width=\"12\" height=\"10\" fill=\"#F4EFE6\"/></g><rect x=\"-3.4\" y=\"40\" width=\"6.8\" height=\"6\" rx=\"2\" fill=\"#3D3733\"/></g></g><g class=\"tail\"><path d=\"M48 48 C38 52 34 64 36 84 C40 78 44 66 47 56 Z\" fill=\"#4A3628\"/></g><path d=\"M46 54 C44 42 56 36 76 36 C92 36 102 37 109 42 C113 34 118 26 123 19 C126 15 132 15 135 19 L137 24 C131 34 124 44 119 54 C117 64 108 72 94 73 C84 74 70 74 62 73 C52 72 47 64 46 54 Z\" fill=\"#A9876A\" stroke=\"#3D3733\" stroke-width=\"1.2\"/><path d=\"M108 43 C110 34 120 22 129 15 L133 18 C126 24 118 34 113 46 Z\" fill=\"#4A3628\"/><g class=\"head-side\"><path d=\"M123 17 C127 10 136 10 141 16 L153 33 C155 38 152 42 147 41 L137 38 C131 36 126 31 123 25 Z\" fill=\"#A9876A\" stroke=\"#3D3733\" stroke-width=\"1.2\"/><path d=\"M146 33 L153 33 C155 38 152 42 147 41 L143 39 Z\" fill=\"#4A3628\" opacity=\".55\"/><path d=\"M131 15 L141 30\" stroke=\"#F4EFE6\" stroke-width=\"2.4\" stroke-linecap=\"round\"/><circle cx=\"136.5\" cy=\"21.5\" r=\"1.7\" fill=\"#3D3733\"/><path d=\"M127 14 L125 4 L132 11 Z\" fill=\"#A9876A\" stroke=\"#3D3733\" stroke-width=\"1\" stroke-linejoin=\"round\"/></g></svg>", "horse2": "<svg viewBox=\"0 0 160 120\" xmlns=\"http://www.w3.org/2000/svg\" focusable=\"false\"><defs><clipPath id=\"zh2-b\"><path d=\"M46 54 C44 42 56 36 76 36 C92 36 102 37 109 42 C113 34 118 26 123 19 C126 15 132 15 135 19 L137 24 C131 34 124 44 119 54 C117 64 108 72 94 73 C84 74 70 74 62 73 C52 72 47 64 46 54 Z\"/></clipPath></defs><g transform=\"translate(97 62)\"><g class=\"leg fl\"><clipPath id=\"zh2-lfl\"><path d=\"M-5 0 C-5 8 -3.2 14 -3 22 L-3 41 L3 41 L3 22 C3.2 14 5 8 5 0 Z\"/></clipPath><path d=\"M-5 0 C-5 8 -3.2 14 -3 22 L-3 41 L3 41 L3 22 C3.2 14 5 8 5 0 Z\" fill=\"#5A4434\"/><g clip-path=\"url(#zh2-lfl)\"></g><rect x=\"-3.4\" y=\"40\" width=\"6.8\" height=\"6\" rx=\"2\" fill=\"#3D3733\"/></g></g><g transform=\"translate(57 62)\"><g class=\"leg bl\"><clipPath id=\"zh2-lbl\"><path d=\"M-6 0 C-6 8 -3.2 14 -3 22 L-3 41 L3 41 L3 22 C3.2 14 6 8 6 0 Z\"/></clipPath><path d=\"M-6 0 C-6 8 -3.2 14 -3 22 L-3 41 L3 41 L3 22 C3.2 14 6 8 6 0 Z\" fill=\"#5A4434\"/><g clip-path=\"url(#zh2-lbl)\"></g><rect x=\"-3.4\" y=\"40\" width=\"6.8\" height=\"6\" rx=\"2\" fill=\"#3D3733\"/></g></g><g transform=\"translate(105 62)\"><g class=\"leg fr\"><clipPath id=\"zh2-lfr\"><path d=\"M-5 0 C-5 8 -3.2 14 -3 22 L-3 41 L3 41 L3 22 C3.2 14 5 8 5 0 Z\"/></clipPath><path d=\"M-5 0 C-5 8 -3.2 14 -3 22 L-3 41 L3 41 L3 22 C3.2 14 5 8 5 0 Z\" fill=\"#6E5442\" stroke=\"#3D3733\" stroke-width=\"1\"/><g clip-path=\"url(#zh2-lfr)\"></g><rect x=\"-3.4\" y=\"40\" width=\"6.8\" height=\"6\" rx=\"2\" fill=\"#3D3733\"/></g></g><g transform=\"translate(64 62)\"><g class=\"leg br\"><clipPath id=\"zh2-lbr\"><path d=\"M-6 0 C-6 8 -3.2 14 -3 22 L-3 41 L3 41 L3 22 C3.2 14 6 8 6 0 Z\"/></clipPath><path d=\"M-6 0 C-6 8 -3.2 14 -3 22 L-3 41 L3 41 L3 22 C3.2 14 6 8 6 0 Z\" fill=\"#6E5442\" stroke=\"#3D3733\" stroke-width=\"1\"/><g clip-path=\"url(#zh2-lbr)\"></g><rect x=\"-3.4\" y=\"40\" width=\"6.8\" height=\"6\" rx=\"2\" fill=\"#3D3733\"/></g></g><g class=\"tail\"><path d=\"M48 48 C38 52 34 64 36 84 C40 78 44 66 47 56 Z\" fill=\"#2E231B\"/></g><path d=\"M46 54 C44 42 56 36 76 36 C92 36 102 37 109 42 C113 34 118 26 123 19 C126 15 132 15 135 19 L137 24 C131 34 124 44 119 54 C117 64 108 72 94 73 C84 74 70 74 62 73 C52 72 47 64 46 54 Z\" fill=\"#6E5442\" stroke=\"#3D3733\" stroke-width=\"1.2\"/><path d=\"M108 43 C110 34 120 22 129 15 L133 18 C126 24 118 34 113 46 Z\" fill=\"#2E231B\"/><g class=\"head-side\"><path d=\"M123 17 C127 10 136 10 141 16 L153 33 C155 38 152 42 147 41 L137 38 C131 36 126 31 123 25 Z\" fill=\"#6E5442\" stroke=\"#3D3733\" stroke-width=\"1.2\"/><path d=\"M146 33 L153 33 C155 38 152 42 147 41 L143 39 Z\" fill=\"#2E231B\" opacity=\".55\"/><circle cx=\"136.5\" cy=\"21.5\" r=\"1.7\" fill=\"#3D3733\"/><path d=\"M127 14 L125 4 L132 11 Z\" fill=\"#6E5442\" stroke=\"#3D3733\" stroke-width=\"1\" stroke-linejoin=\"round\"/></g></svg>", "zebra": "<svg viewBox=\"0 0 160 120\" xmlns=\"http://www.w3.org/2000/svg\" focusable=\"false\"><defs><clipPath id=\"zz-b\"><path d=\"M46 54 C44 42 56 36 76 36 C92 36 102 37 109 42 C113 34 118 26 123 19 C126 15 132 15 135 19 L137 24 C131 34 124 44 119 54 C117 64 108 72 94 73 C84 74 70 74 62 73 C52 72 47 64 46 54 Z\"/></clipPath></defs><g transform=\"translate(97 62)\"><g class=\"leg fl\"><clipPath id=\"zz-lfl\"><path d=\"M-5 0 C-5 8 -3.2 14 -3 22 L-3 41 L3 41 L3 22 C3.2 14 5 8 5 0 Z\"/></clipPath><path d=\"M-5 0 C-5 8 -3.2 14 -3 22 L-3 41 L3 41 L3 22 C3.2 14 5 8 5 0 Z\" fill=\"#E4DED3\"/><g clip-path=\"url(#zz-lfl)\"><rect x=\"-6\" y=\"9\" width=\"12\" height=\"3\" fill=\"#6B655F\"/><rect x=\"-6\" y=\"18\" width=\"12\" height=\"2.6\" fill=\"#6B655F\"/><rect x=\"-6\" y=\"27\" width=\"12\" height=\"2.4\" fill=\"#6B655F\"/><rect x=\"-6\" y=\"34\" width=\"12\" height=\"2.2\" fill=\"#6B655F\"/></g><rect x=\"-3.4\" y=\"40\" width=\"6.8\" height=\"6\" rx=\"2\" fill=\"#3D3733\"/></g></g><g transform=\"translate(57 62)\"><g class=\"leg bl\"><clipPath id=\"zz-lbl\"><path d=\"M-6 0 C-6 8 -3.2 14 -3 22 L-3 41 L3 41 L3 22 C3.2 14 6 8 6 0 Z\"/></clipPath><path d=\"M-6 0 C-6 8 -3.2 14 -3 22 L-3 41 L3 41 L3 22 C3.2 14 6 8 6 0 Z\" fill=\"#E4DED3\"/><g clip-path=\"url(#zz-lbl)\"><rect x=\"-6\" y=\"9\" width=\"12\" height=\"3\" fill=\"#6B655F\"/><rect x=\"-6\" y=\"18\" width=\"12\" height=\"2.6\" fill=\"#6B655F\"/><rect x=\"-6\" y=\"27\" width=\"12\" height=\"2.4\" fill=\"#6B655F\"/><rect x=\"-6\" y=\"34\" width=\"12\" height=\"2.2\" fill=\"#6B655F\"/></g><rect x=\"-3.4\" y=\"40\" width=\"6.8\" height=\"6\" rx=\"2\" fill=\"#3D3733\"/></g></g><g transform=\"translate(105 62)\"><g class=\"leg fr\"><clipPath id=\"zz-lfr\"><path d=\"M-5 0 C-5 8 -3.2 14 -3 22 L-3 41 L3 41 L3 22 C3.2 14 5 8 5 0 Z\"/></clipPath><path d=\"M-5 0 C-5 8 -3.2 14 -3 22 L-3 41 L3 41 L3 22 C3.2 14 5 8 5 0 Z\" fill=\"#FBF9F5\" stroke=\"#3D3733\" stroke-width=\"1\"/><g clip-path=\"url(#zz-lfr)\"><rect x=\"-6\" y=\"9\" width=\"12\" height=\"3\" fill=\"#3D3733\"/><rect x=\"-6\" y=\"18\" width=\"12\" height=\"2.6\" fill=\"#3D3733\"/><rect x=\"-6\" y=\"27\" width=\"12\" height=\"2.4\" fill=\"#3D3733\"/><rect x=\"-6\" y=\"34\" width=\"12\" height=\"2.2\" fill=\"#3D3733\"/></g><rect x=\"-3.4\" y=\"40\" width=\"6.8\" height=\"6\" rx=\"2\" fill=\"#3D3733\"/></g></g><g transform=\"translate(64 62)\"><g class=\"leg br\"><clipPath id=\"zz-lbr\"><path d=\"M-6 0 C-6 8 -3.2 14 -3 22 L-3 41 L3 41 L3 22 C3.2 14 6 8 6 0 Z\"/></clipPath><path d=\"M-6 0 C-6 8 -3.2 14 -3 22 L-3 41 L3 41 L3 22 C3.2 14 6 8 6 0 Z\" fill=\"#FBF9F5\" stroke=\"#3D3733\" stroke-width=\"1\"/><g clip-path=\"url(#zz-lbr)\"><rect x=\"-6\" y=\"9\" width=\"12\" height=\"3\" fill=\"#3D3733\"/><rect x=\"-6\" y=\"18\" width=\"12\" height=\"2.6\" fill=\"#3D3733\"/><rect x=\"-6\" y=\"27\" width=\"12\" height=\"2.4\" fill=\"#3D3733\"/><rect x=\"-6\" y=\"34\" width=\"12\" height=\"2.2\" fill=\"#3D3733\"/></g><rect x=\"-3.4\" y=\"40\" width=\"6.8\" height=\"6\" rx=\"2\" fill=\"#3D3733\"/></g></g><g class=\"tail\"><path d=\"M47 50 C40 56 38 66 39 78\" stroke=\"#3D3733\" stroke-width=\"2.2\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M39 76 C35 80 36 87 39 90 C42 86 42 80 39 76 Z\" fill=\"#3D3733\"/></g><path d=\"M46 54 C44 42 56 36 76 36 C92 36 102 37 109 42 C113 34 118 26 123 19 C126 15 132 15 135 19 L137 24 C131 34 124 44 119 54 C117 64 108 72 94 73 C84 74 70 74 62 73 C52 72 47 64 46 54 Z\" fill=\"#FBF9F5\" stroke=\"#3D3733\" stroke-width=\"1.2\"/><g clip-path=\"url(#zz-b)\" fill=\"#3D3733\"><path d=\"M54 36 C50 46 50 60 55 76 L59 76 C55 60 55 47 59 36 Z\"/><path d=\"M63 35 C59 47 60 61 64 76 L69 76 C65 61 64 47 68 35 Z\"/><path d=\"M73 35 C70 47 71 61 75 76 L80 76 C76 61 75 47 78 35 Z\"/><path d=\"M84 35 C81 46 83 60 86 76 L90 76 C87 60 86 46 88 35 Z\"/><path d=\"M94 36 C93 46 95 58 98 75 L102 74 C99 58 98 46 98 36 Z\"/><path d=\"M103 38 C103 46 105 56 109 70 L113 66 C109 56 108 46 107 39 Z\"/><path d=\"M106 48 L125 26 L128 29 L109 52 Z\"/><path d=\"M112 41 L129 21 L132 24 L114 45 Z\"/><path d=\"M116 55 L133 31 L135 34 L118 59 Z\"/><path d=\"M46 49 C50 51 53 51 56 49 L56 53 C53 55 50 55 46 53 Z\"/></g><path d=\"M108 42 L111 36 L113 38 L116 31 L118 33 L121 26 L123 28 L126 21 L128 23 L131 17 L127 15 L108 41 Z\" fill=\"#3D3733\"/><g class=\"head-side\"><path d=\"M123 17 C127 10 136 10 141 16 L153 33 C155 38 152 42 147 41 L137 38 C131 36 126 31 123 25 Z\" fill=\"#FBF9F5\" stroke=\"#3D3733\" stroke-width=\"1.2\"/><path d=\"M145 31 L153 33 C155 38 152 42 147 41 L141 39 Z\" fill=\"#3D3733\"/><path d=\"M129 14 L132 24 M134 14 L138 25 M139 18 L143 27\" stroke=\"#3D3733\" stroke-width=\"2\" stroke-linecap=\"round\"/><circle cx=\"136.5\" cy=\"21.5\" r=\"1.7\" fill=\"#3D3733\"/><path d=\"M127 14 L125 4 L132 11 Z\" fill=\"#FBF9F5\" stroke=\"#3D3733\" stroke-width=\"1\" stroke-linejoin=\"round\"/></g><g class=\"head-front\"><path d=\"M125 11 L120 2 L129 8 Z M139 11 L144 2 L135 8 Z\" fill=\"#FBF9F5\" stroke=\"#3D3733\" stroke-width=\"1\" stroke-linejoin=\"round\"/><path d=\"M123 15 C123 7 141 7 141 15 L139 35 C138 42 126 42 125 35 Z\" fill=\"#FBF9F5\" stroke=\"#3D3733\" stroke-width=\"1.2\"/><path d=\"M125.6 31 C126 42 138 42 138.4 31 Z\" fill=\"#3D3733\"/><path d=\"M127.5 13 L132 17 L136.5 13 M127 18.5 L132 22.5 L137 18.5 M127 24 L132 27.5 L137 24\" stroke=\"#3D3733\" stroke-width=\"1.8\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><circle cx=\"127\" cy=\"21.5\" r=\"1.6\" fill=\"#3D3733\"/><circle cx=\"137\" cy=\"21.5\" r=\"1.6\" fill=\"#3D3733\"/></g></svg>", "horse3": "<svg viewBox=\"0 0 160 120\" xmlns=\"http://www.w3.org/2000/svg\" focusable=\"false\"><defs><clipPath id=\"zh3-b\"><path d=\"M46 54 C44 42 56 36 76 36 C92 36 102 37 109 42 C113 34 118 26 123 19 C126 15 132 15 135 19 L137 24 C131 34 124 44 119 54 C117 64 108 72 94 73 C84 74 70 74 62 73 C52 72 47 64 46 54 Z\"/></clipPath></defs><g transform=\"translate(97 62)\"><g class=\"leg fl\"><clipPath id=\"zh3-lfl\"><path d=\"M-5 0 C-5 8 -3.2 14 -3 22 L-3 41 L3 41 L3 22 C3.2 14 5 8 5 0 Z\"/></clipPath><path d=\"M-5 0 C-5 8 -3.2 14 -3 22 L-3 41 L3 41 L3 22 C3.2 14 5 8 5 0 Z\" fill=\"#A88D73\"/><g clip-path=\"url(#zh3-lfl)\"></g><rect x=\"-3.4\" y=\"40\" width=\"6.8\" height=\"6\" rx=\"2\" fill=\"#3D3733\"/></g></g><g transform=\"translate(57 62)\"><g class=\"leg bl\"><clipPath id=\"zh3-lbl\"><path d=\"M-6 0 C-6 8 -3.2 14 -3 22 L-3 41 L3 41 L3 22 C3.2 14 6 8 6 0 Z\"/></clipPath><path d=\"M-6 0 C-6 8 -3.2 14 -3 22 L-3 41 L3 41 L3 22 C3.2 14 6 8 6 0 Z\" fill=\"#A88D73\"/><g clip-path=\"url(#zh3-lbl)\"></g><rect x=\"-3.4\" y=\"40\" width=\"6.8\" height=\"6\" rx=\"2\" fill=\"#3D3733\"/></g></g><g transform=\"translate(105 62)\"><g class=\"leg fr\"><clipPath id=\"zh3-lfr\"><path d=\"M-5 0 C-5 8 -3.2 14 -3 22 L-3 41 L3 41 L3 22 C3.2 14 5 8 5 0 Z\"/></clipPath><path d=\"M-5 0 C-5 8 -3.2 14 -3 22 L-3 41 L3 41 L3 22 C3.2 14 5 8 5 0 Z\" fill=\"#C2A68A\" stroke=\"#3D3733\" stroke-width=\"1\"/><g clip-path=\"url(#zh3-lfr)\"><rect x=\"-6\" y=\"31\" width=\"12\" height=\"10\" fill=\"#F4EFE6\"/></g><rect x=\"-3.4\" y=\"40\" width=\"6.8\" height=\"6\" rx=\"2\" fill=\"#3D3733\"/></g></g><g transform=\"translate(64 62)\"><g class=\"leg br\"><clipPath id=\"zh3-lbr\"><path d=\"M-6 0 C-6 8 -3.2 14 -3 22 L-3 41 L3 41 L3 22 C3.2 14 6 8 6 0 Z\"/></clipPath><path d=\"M-6 0 C-6 8 -3.2 14 -3 22 L-3 41 L3 41 L3 22 C3.2 14 6 8 6 0 Z\" fill=\"#C2A68A\" stroke=\"#3D3733\" stroke-width=\"1\"/><g clip-path=\"url(#zh3-lbr)\"><rect x=\"-6\" y=\"31\" width=\"12\" height=\"10\" fill=\"#F4EFE6\"/></g><rect x=\"-3.4\" y=\"40\" width=\"6.8\" height=\"6\" rx=\"2\" fill=\"#3D3733\"/></g></g><g class=\"tail\"><path d=\"M48 48 C38 52 34 64 36 84 C40 78 44 66 47 56 Z\" fill=\"#5C4635\"/></g><path d=\"M46 54 C44 42 56 36 76 36 C92 36 102 37 109 42 C113 34 118 26 123 19 C126 15 132 15 135 19 L137 24 C131 34 124 44 119 54 C117 64 108 72 94 73 C84 74 70 74 62 73 C52 72 47 64 46 54 Z\" fill=\"#C2A68A\" stroke=\"#3D3733\" stroke-width=\"1.2\"/><path d=\"M108 43 C110 34 120 22 129 15 L133 18 C126 24 118 34 113 46 Z\" fill=\"#5C4635\"/><g class=\"head-side\"><path d=\"M123 17 C127 10 136 10 141 16 L153 33 C155 38 152 42 147 41 L137 38 C131 36 126 31 123 25 Z\" fill=\"#C2A68A\" stroke=\"#3D3733\" stroke-width=\"1.2\"/><path d=\"M146 33 L153 33 C155 38 152 42 147 41 L143 39 Z\" fill=\"#5C4635\" opacity=\".55\"/><path d=\"M131 15 L141 30\" stroke=\"#F4EFE6\" stroke-width=\"2.4\" stroke-linecap=\"round\"/><circle cx=\"136.5\" cy=\"21.5\" r=\"1.7\" fill=\"#3D3733\"/><path d=\"M127 14 L125 4 L132 11 Z\" fill=\"#C2A68A\" stroke=\"#3D3733\" stroke-width=\"1\" stroke-linejoin=\"round\"/></g></svg>"} as Record<"horse1" | "horse2" | "zebra" | "horse3", string>;
const RUN_MS = 9000;

type State = "idle" | "playing" | "paused" | "done";

export default function HerdWalk() {
  const motionOK = useMotionOK();
  const ref = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<State>("idle");
  const [run, setRun] = useState(0); // remount key for replay
  const elapsed = useRef(0);
  const startedAt = useRef(0);

  // Start once when the strip is mostly in view.
  useEffect(() => {
    const el = ref.current;
    if (!el || !motionOK || state !== "idle" || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setState("playing");
          io.disconnect();
        }
      },
      { threshold: 0.6 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [motionOK, state, run]);

  // Track time so pause/resume and the end state line up with the CSS.
  useEffect(() => {
    if (state !== "playing") return;
    startedAt.current = performance.now();
    const t = window.setTimeout(() => setState("done"), RUN_MS - elapsed.current);
    return () => {
      window.clearTimeout(t);
      elapsed.current += performance.now() - startedAt.current;
    };
  }, [state]);

  const onControl = () => {
    if (state === "playing") setState("paused");
    else if (state === "paused") setState("playing");
    else if (state === "done") {
      elapsed.current = 0;
      setRun((r) => r + 1);
      setState("playing");
    }
  };

  const cls = [
    "zt-herd",
    motionOK ? "is-ready" : "",
    state === "playing" ? "is-playing" : "",
    state === "paused" ? "is-paused" : "",
  ].join(" ");

  return (
    <div className="relative">
      <div ref={ref} key={run} className={cls} aria-hidden="true">
        <div className="zt-hw horses">
          <div className="zt-an a1" dangerouslySetInnerHTML={{ __html: SVG.horse1 }} />
          <div className="zt-an a2" dangerouslySetInnerHTML={{ __html: SVG.horse2 }} />
          <div className="zt-an a3" dangerouslySetInnerHTML={{ __html: SVG.horse3 }} />
        </div>
        <div className="zt-hw zeb">
          <div className="zt-an az" dangerouslySetInnerHTML={{ __html: SVG.zebra }} />
        </div>
      </div>
      {motionOK && state !== "idle" && (
        <button
          type="button"
          onClick={onControl}
          aria-label={state === "playing" ? "Pause the herd animation" : state === "paused" ? "Play the herd animation" : "Replay the herd animation"}
          className="absolute right-4 md:right-8 -top-2 flex h-11 w-11 items-center justify-center rounded-full text-[#6B655F] transition-colors duration-300 ease-brand hover:bg-[#3D3733]/5 hover:text-[#3D3733]"
        >
          {state === "playing" ? <Pause className="h-4 w-4" aria-hidden="true" /> : state === "paused" ? <Play className="h-4 w-4" aria-hidden="true" /> : <RotateCcw className="h-4 w-4" aria-hidden="true" />}
        </button>
      )}
    </div>
  );
}
