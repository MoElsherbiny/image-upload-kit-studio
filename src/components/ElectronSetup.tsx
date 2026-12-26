import { useState } from 'react';
import { BookOpen, Check, Copy, ExternalLink, Monitor, Terminal } from 'lucide-react';
import { toast } from 'sonner';
import { PKG } from '../brand';

const modes = {
  local: {
    label: 'On device',
    description: 'Process images offline with Sharp in a utility process. Save the optimized files in the app profile.',
    next: 'Bundle the preload and worker separately. Merge the native unpack settings into your packager configuration.',
  },
  remote: {
    label: 'HTTPS API',
    description: 'Send files from the renderer to your authenticated HTTPS endpoint. Only the server needs Sharp.',
    next: 'Pass a trusted endpoint to uploadRemote. Restrict the API to the app origin and authorize each operation.',
  },
  both: {
    label: 'Both',
    description: 'Save images locally, upload selected items later, or let users opt in to automatic sync.',
    next: 'Connect the preload and worker. Supply a receipt-aware sync transport and a consent callback in main.',
  },
};

const selectClass = 'mt-2 w-full rounded-lg border border-line-strong bg-surface-2 px-3 py-2 text-sm text-fg focus-visible:outline-accent';

export function ElectronSetup() {
  const [mode, setMode] = useState<keyof typeof modes>('both');
  const [framework, setFramework] = useState('react');
  const [packager, setPackager] = useState('builder');
  const [dryRun, setDryRun] = useState(true);
  const [copied, setCopied] = useState('');
  const command = `npx ${PKG.name}@${PKG.version} init --electron ${mode} --framework ${framework} --packager ${packager} --scaffold --yes${dryRun ? ' --dry-run' : ''}`;
  const snippet = mode === 'remote'
    ? "import { uploadRemote, uploadSelection } from './iuk-electron/renderer';\n\nawait uploadSelection(files, file => uploadRemote(file, endpoint));"
    : "import { localImages, uploadSelection } from './iuk-electron/renderer';\n\nconst { uploader } = localImages(window.images);\nawait uploadSelection(files, file => uploader(file, {\n  outputFormat: 'webp', quality: 85,\n}));";
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(command);
      setCopied(command);
      toast.success('Setup command copied');
    } catch {
      toast.error('Select the command and copy it manually.');
    }
  };
  return (
    <div className="grid gap-5 lg:grid-cols-[2fr_3fr]">
      <div className="space-y-5 rounded-2xl border border-line bg-surface p-5 sm:p-6">
        <fieldset>
          <legend className="mb-3 flex items-center gap-2 font-semibold text-fg">
            <Monitor className="h-4 w-4 text-accent" aria-hidden /> Process images
          </legend>
          <div className="grid grid-cols-3 gap-1 rounded-xl bg-surface-2 p-1">
            {(Object.keys(modes) as (keyof typeof modes)[]).map(key => (
              <button key={key} type="button" aria-pressed={key === mode} onClick={() => setMode(key)}
                className={`rounded-lg px-1 py-2 text-sm font-semibold transition ${key === mode ? 'bg-surface-3 text-accent shadow-sm' : 'text-muted hover:text-fg'}`}>
                {modes[key].label}
              </button>
            ))}
          </div>
          <p className="mt-3 text-sm leading-relaxed text-muted" aria-live="polite">{modes[mode].description}</p>
        </fieldset>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="text-sm font-semibold text-fg">Renderer
            <select className={selectClass} value={framework} onChange={e => setFramework(e.target.value)}>
              <option value="react">React</option><option value="vue">Vue</option>
              <option value="angular">Angular</option><option value="client">Vanilla JS</option>
            </select>
          </label>
          <label className="text-sm font-semibold text-fg">Packager
            <select className={selectClass} value={packager} onChange={e => setPackager(e.target.value)}>
              <option value="builder">electron-builder</option><option value="forge">Electron Forge</option>
            </select>
          </label>
        </div>
        <label className="flex items-start gap-2.5 text-sm text-fg-2">
          <input type="checkbox" className="mt-1 accent-accent" checked={dryRun} onChange={e => setDryRun(e.target.checked)} />
          Preview changes before installing dependencies or writing files
        </label>
        <div className="flex flex-wrap gap-5 text-sm font-semibold text-accent">
          <a href={PKG.desktop} className="inline-flex items-center gap-2 hover:underline"><BookOpen size={16} /> Electron guide</a>
          <a href={PKG.example} className="inline-flex items-center gap-2 hover:underline">Example app <ExternalLink size={14} /></a>
        </div>
      </div>
      <div className="min-w-0 overflow-hidden rounded-2xl border border-line bg-[#0b0f19] text-sky-100">
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-3">
          <span className="flex items-center gap-2 text-sm font-semibold"><Terminal size={16} /> {dryRun ? 'Preview setup' : 'Install and scaffold'}</span>
          <button type="button" onClick={copy} aria-label="Copy Electron command"
            className="inline-flex items-center gap-2 rounded-lg border border-white/15 px-3 py-1.5 text-xs hover:bg-white/10">
            {copied === command ? <Check size={14} /> : <Copy size={14} />} {copied === command ? 'Copied' : 'Copy'}
          </button>
        </div>
        <div className="space-y-4 p-5">
          <code className="block select-all break-words font-mono text-xs leading-6 text-sky-300">{command.split(' ').map((word, i) => (
            <span key={i}>{i > 0 && ' '}<span className="whitespace-nowrap">{word}</span></span>
          ))}</code>
          <p className="text-sm leading-relaxed text-slate-300">{modes[mode].next}</p>
          <p className="text-xs font-semibold uppercase tracking-widest text-slate-400">Renderer after setup</p>
          <pre className="whitespace-pre-wrap break-words font-mono text-xs leading-6"><code>{snippet}</code></pre>
        </div>
      </div>
    </div>
  );
}
