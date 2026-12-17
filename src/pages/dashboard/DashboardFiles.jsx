import React from 'react';
import { Icon } from '@iconify/react';
import { useTheme } from '../../contexts/ThemeContext';

const DashboardFiles = () => {
  const { isDark } = useTheme();

  const fileTypeIcon = (format) => {
    const map = {
      pdf: { icon: 'fluent:document-pdf-24-regular', color: 'text-rose-400 bg-rose-500/10' },
      png: { icon: 'fluent:image-24-regular', color: 'text-accent bg-accent/10' },
      jpg: { icon: 'fluent:image-24-regular', color: 'text-accent bg-accent/10' },
      mp4: { icon: 'fluent:video-24-regular', color: 'text-violet-400 bg-violet-500/10' },
    };
    return map[format?.toLowerCase()] || { icon: 'fluent:document-24-regular', color: 'text-muted bg-surface' };
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="mb-3 flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-subtle"><span className="h-px w-5 bg-accent" />Dashboard</p>
          <h1 className="text-[1.75rem] font-semibold leading-tight tracking-[-0.03em] text-fg sm:text-[2.125rem] mb-2">Files</h1>
          <p className="text-subtle dark:text-muted">Manage and upload your files</p>
        </div>
        <button className="flex items-center gap-2 px-5 py-2.5 bg-accent hover:bg-accent-strong text-accent-ink rounded-xl font-semibold transition-all shadow-lg shadow-accent/20">
          <Icon icon="fluent:cloud-arrow-up-24-regular" width="20" />
          Upload File
        </button>
      </div>

      {/* Upload Drop Zone */}
      <div className={`border-2 border-dashed rounded-xl p-12 text-center transition-colors ${
        isDark ? 'border-line hover:border-accent/50 bg-surface' : 'border-line hover:border-accent/60 bg-raised/50'
      }`}>
        <Icon icon="fluent:cloud-arrow-up-24-regular" width="56" className="mx-auto mb-4 text-muted opacity-60" />
        <p className={`text-lg font-semibold mb-2 ${isDark ? 'text-white' : 'text-fg'}`}>
          Drag &amp; drop files here
        </p>
        <p className="text-sm text-subtle mb-4">or click to browse</p>
        <button className="px-5 py-2 bg-accent/10 hover:bg-accent/20 text-accent rounded-xl text-sm font-semibold transition-colors">
          Browse Files
        </button>
      </div>

      {/* Empty State */}
      <div className={`rounded-xl border text-center py-16 ${isDark ? 'bg-surface border-line' : 'bg-surface border-line'}`}>
        <Icon icon="fluent:folder-open-24-regular" width="64" className="mx-auto mb-4 text-muted opacity-30" />
        <p className={`text-lg font-semibold mb-2 ${isDark ? 'text-muted' : 'text-muted'}`}>No files uploaded yet</p>
        <p className="text-sm text-subtle">Files you upload will appear here.</p>
        <p className="text-xs text-muted mt-4">
          File upload requires backend Cloudinary/Multer integration — connect your upload endpoint to activate this feature.
        </p>
      </div>
    </div>
  );
};

export default DashboardFiles;
