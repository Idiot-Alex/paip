import {
  Plus,
  FolderOpen,
  BookOpen,
  Bug,
  Github,
} from "lucide-react";

interface WelcomeScreenProps {
  onCreateCollection: () => void;
  onOpenCollection: () => void;
}

export default function WelcomeScreen({
  onCreateCollection,
  onOpenCollection,
}: WelcomeScreenProps) {
  return (
    <main className="flex-1 p-8 lg:p-12">
      <div className="max-w-2xl">
        {/* 产品Logo和名称 */}
        <div className="mb-8">
          <div className="flex items-center gap-4 mb-4">
            <div className="avatar placeholder">
              <div className="bg-primary text-primary-content rounded-2xl w-16 h-16">
                <span className="text-2xl font-bold flex items-center justify-center w-full h-full">
                  P
                </span>
              </div>
            </div>
            <div>
              <h1 className="text-4xl font-bold">papi</h1>
            </div>
          </div>
          <p className="text-lg text-base-content/60">
            Opensource IDE for exploring and testing APIs
          </p>
        </div>

        {/* COLLECTIONS 分组 */}
        <div className="mb-12">
          <h2 className="text-sm font-semibold text-base-content/60 uppercase tracking-wider mb-4">
            COLLECTIONS
          </h2>
          <div className="space-y-3">
            <button
              className="flex items-center gap-3 text-left hover:bg-base-200 p-3 rounded-lg w-full transition-colors"
              onClick={onCreateCollection}
            >
              <Plus className="w-5 h-5 text-base-content/70" />
              <span className="text-base">Create Collection</span>
            </button>
            <button
              className="flex items-center gap-3 text-left hover:bg-base-200 p-3 rounded-lg w-full transition-colors"
              onClick={onOpenCollection}
            >
              <FolderOpen className="w-5 h-5 text-base-content/70" />
              <span className="text-base">Open Collection</span>
            </button>
            <button
              className="flex items-center gap-3 text-left hover:bg-base-200 p-3 rounded-lg w-full transition-colors"
              onClick={() => {
                // TODO: 实现导入Collection功能
                console.log("Import collection clicked");
              }}
            >
              <Plus className="w-5 h-5 text-base-content/70" />
              <span className="text-base">Import Collection</span>
            </button>
          </div>
        </div>

        {/* LINKS 分组 */}
        <div>
          <h2 className="text-sm font-semibold text-base-content/60 uppercase tracking-wider mb-4">
            LINKS
          </h2>
          <div className="space-y-3">
            <a
              href="https://github.com/your-username/papi"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-3 text-left hover:bg-base-200 p-3 rounded-lg w-full transition-colors"
            >
              <BookOpen className="w-5 h-5 text-base-content/70" />
              <span className="text-base">Documentation</span>
            </a>
            <a
              href="https://github.com/your-username/papi/issues"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-3 text-left hover:bg-base-200 p-3 rounded-lg w-full transition-colors"
            >
              <Bug className="w-5 h-5 text-base-content/70" />
              <span className="text-base">Report Issues</span>
            </a>
            <a
              href="https://github.com/your-username/papi"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-3 text-left hover:bg-base-200 p-3 rounded-lg w-full transition-colors"
            >
              <Github className="w-5 h-5 text-base-content/70" />
              <span className="text-base">GitHub</span>
            </a>
          </div>
        </div>
      </div>
    </main>
  );
}