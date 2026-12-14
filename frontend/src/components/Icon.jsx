import { Code2, Brain, Smartphone, Globe, Server, Palette, Database, Infinity as InfinityIcon, Plug, Headset, Layers, Wrench, Rocket, ShieldCheck, Sparkles } from 'lucide-react';

// Names you can type in the admin panel for a service icon
export const ICONS = {
  code: Code2, brain: Brain, smartphone: Smartphone, globe: Globe, server: Server, palette: Palette,
  database: Database, infinity: InfinityIcon, plug: Plug, headset: Headset, layers: Layers,
  wrench: Wrench, rocket: Rocket, shield: ShieldCheck, sparkles: Sparkles,
};

export default function Icon({ name, size = 22 }) {
  const C = ICONS[name] || Code2;
  return <C size={size} strokeWidth={1.8} aria-hidden="true" />;
}
