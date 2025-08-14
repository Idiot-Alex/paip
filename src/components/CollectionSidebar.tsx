import {
  Plus,
  ChevronRight,
  MoreVertical,
  Settings,
  FolderOpen,
  Search,
  Copy,
  Play,
  Edit,
  Trash2,
  Folder,
  Download,
  Code,
} from "lucide-react";
import { Collection, ApiRequest } from "../types";

interface CollectionSidebarProps {
  collections: Collection[];
  searchKeyword: string;
  selectedRequest: ApiRequest | null;
  onSearchChange: (keyword: string) => void;
  onCreateCollection: () => void;
  onOpenCollection: () => void;
  onNewRequest: (collectionId: string) => void;
  onRequestSelect: (request: ApiRequest) => void;
  onRenameCollection: (collectionId: string) => void;
  onRemoveCollection: (collectionId: string) => void;
  onRenameRequest: (collectionId: string, requestId: string) => void;
  onCloneRequest: (collectionId: string, requestId: string) => void;
  onDeleteRequest: (collectionId: string, requestId: string) => void;
  onRunRequest: (request: ApiRequest) => void;
  onGenerateCode: (request: ApiRequest) => void;
  errorMessage: string;
  onClearError: () => void;
}

export default function CollectionSidebar({
  collections,
  searchKeyword,
  selectedRequest,
  onSearchChange,
  onCreateCollection,
  onOpenCollection,
  onNewRequest,
  onRequestSelect,
  onRenameCollection,
  onRemoveCollection,
  onRenameRequest,
  onCloneRequest,
  onDeleteRequest,
  onRunRequest,
  onGenerateCode,
  errorMessage,
  onClearError,
}: CollectionSidebarProps) {
  // 搜索过滤功能
  const filteredCollections = collections
    .map((collection) => {
      if (!searchKeyword.trim()) {
        return collection;
      }

      const keyword = searchKeyword.toLowerCase().trim();

      // 过滤API请求
      const filteredRequests = collection.requests.filter(
        (request) =>
          request.name.toLowerCase().includes(keyword) ||
          request.url.toLowerCase().includes(keyword) ||
          request.method.toLowerCase().includes(keyword),
      );

      // 如果collection名称匹配或者有匹配的API请求，则显示该collection
      const collectionMatches = collection.name.toLowerCase().includes(keyword);

      if (collectionMatches || filteredRequests.length > 0) {
        return {
          ...collection,
          requests: collectionMatches ? collection.requests : filteredRequests,
        };
      }

      return null;
    })
    .filter(Boolean) as Collection[];

  return (
    <aside className="min-h-full w-64 bg-base-200 text-base-content flex flex-col">
      {/* 第一行：Logo 和标题 */}
      <div className="p-4 border-b border-base-300">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="avatar placeholder">
              <div className="bg-primary text-primary-content rounded-xl w-10 h-10">
                <span className="text-lg font-bold flex items-center justify-center w-full h-full">
                  P
                </span>
              </div>
            </div>
            <div>
              <h1 className="text-xl font-bold">Papi</h1>
              <p className="text-xs text-base-content/70">API 管理工具</p>
            </div>
          </div>
          <div className="dropdown dropdown-end">
            <button
              tabIndex={0}
              className="btn btn-ghost btn-square btn-sm"
            >
              <MoreVertical className="w-4 h-4 text-gray-500" />
            </button>
            <ul
              tabIndex={0}
              className="dropdown-content menu bg-base-100 rounded-box z-[1] w-52 p-2 shadow-lg border border-base-300"
            >
              <li>
                <a
                  onClick={onCreateCollection}
                  className="flex items-center gap-2"
                >
                  <Plus className="w-4 h-4" />
                  Create Collection
                </a>
              </li>
              <li>
                <a
                  onClick={onOpenCollection}
                  className="flex items-center gap-2"
                >
                  <FolderOpen className="w-4 h-4" />
                  Open Collection
                </a>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* 第二行：接口集合树形结构 */}
      <div className="flex-1 overflow-y-auto p-4">
        {/* 错误提示 */}
        {errorMessage && (
          <div className="alert alert-error mb-4">
            <span>{errorMessage}</span>
            <button className="btn btn-ghost btn-xs" onClick={onClearError}>
              ✕
            </button>
          </div>
        )}

        <div className="space-y-2">
          {/* 搜索框 */}
          <div className="mb-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none z-10" />
              <input
                type="text"
                placeholder="搜索API请求..."
                className="input input-bordered input-sm w-full pl-10 pr-3"
                value={searchKeyword}
                onChange={(e) => onSearchChange(e.target.value)}
              />
            </div>
          </div>

          {/* 添加新集合按钮 */}
          <div className="mb-4">
            <button
              className="btn btn-outline btn-sm w-full"
              onClick={onCreateCollection}
            >
              <Plus className="w-4 h-4" />
              Create Collection
            </button>
          </div>

          {/* 分隔符 */}
          <div className="divider my-2"></div>

          {/* Collections */}
          {filteredCollections.length > 0 ? (
            filteredCollections.map((collection) => (
              <div key={collection.id} className="mb-1">
                <details className="group">
                  <summary className="flex items-center justify-between px-2 py-1.5 hover:bg-gray-100 cursor-pointer list-none rounded">
                    <div className="flex items-center gap-1.5">
                      <ChevronRight className="w-3 h-3 transition-transform group-open:rotate-90 text-gray-500" />
                      <span className="text-sm text-gray-800 font-normal">
                        {collection.name}
                      </span>
                    </div>
                    <div className="dropdown dropdown-end">
                      <button
                        tabIndex={0}
                        className="opacity-0 group-hover:opacity-100 p-1 hover:bg-gray-200 rounded"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <MoreVertical className="w-3 h-3 text-gray-500" />
                      </button>
                      <ul
                        tabIndex={0}
                        className="dropdown-content menu bg-base-100 rounded-box z-[1] w-52 p-2 shadow-lg border border-base-300"
                      >
                        <li>
                          <a
                            onClick={() => onNewRequest(collection.id)}
                            className="flex items-center gap-2"
                          >
                            <Plus className="w-4 h-4" />
                            New Request
                          </a>
                        </li>
                        <li>
                          <a
                            onClick={() => {
                              // TODO: 实现新建文件夹功能
                              console.log("New Folder clicked");
                            }}
                            className="flex items-center gap-2"
                          >
                            <Folder className="w-4 h-4" />
                            New Folder
                          </a>
                        </li>
                        <div className="divider my-1"></div>
                        <li>
                          <a
                            onClick={() => {
                              // TODO: 实现克隆功能
                              console.log("Clone collection:", collection.id);
                            }}
                            className="flex items-center gap-2"
                          >
                            <Copy className="w-4 h-4" />
                            Clone
                          </a>
                        </li>
                        <li>
                          <a
                            onClick={() => {
                              // TODO: 实现运行功能
                              console.log("Run collection:", collection.id);
                            }}
                            className="flex items-center gap-2"
                          >
                            <Play className="w-4 h-4" />
                            Run
                          </a>
                        </li>
                        <li>
                          <a
                            onClick={() => onRenameCollection(collection.id)}
                            className="flex items-center gap-2"
                          >
                            <Edit className="w-4 h-4" />
                            Rename
                          </a>
                        </li>
                        <li>
                          <a
                            onClick={() => {
                              // TODO: 实现导出功能
                              console.log("Export collection:", collection.id);
                            }}
                            className="flex items-center gap-2"
                          >
                            <Download className="w-4 h-4" />
                            Export
                          </a>
                        </li>
                        <div className="divider my-1"></div>
                        <li>
                          <a
                            onClick={() => onRemoveCollection(collection.id)}
                            className="flex items-center gap-2 text-red-600"
                          >
                            <Trash2 className="w-4 h-4" />
                            Remove
                          </a>
                        </li>
                        <li>
                          <a
                            onClick={() => {
                              // TODO: 实现设置功能
                              console.log("Collection settings:", collection.id);
                            }}
                            className="flex items-center gap-2"
                          >
                            <Settings className="w-4 h-4" />
                            Settings
                          </a>
                        </li>
                      </ul>
                    </div>
                  </summary>
                  <div className="ml-4 mt-0.5">
                    {/* API 请求列表 */}
                    {collection.requests.map((request) => (
                      <div
                        key={request.id}
                        className={`group flex items-center justify-between px-2 py-1.5 cursor-pointer rounded ml-1 ${
                          selectedRequest?.id === request.id
                            ? "bg-blue-100 border-l-2 border-blue-500"
                            : "hover:bg-gray-100"
                        }`}
                        onClick={() => onRequestSelect(request)}
                      >
                        <div className="flex items-center gap-2">
                          <span
                            className={`text-xs font-semibold px-1 py-0.5 rounded text-white ${
                              request.method === "GET"
                                ? "bg-green-600"
                                : request.method === "POST"
                                  ? "bg-purple-600"
                                  : request.method === "PUT"
                                    ? "bg-blue-600"
                                    : request.method === "DELETE"
                                      ? "bg-red-600"
                                      : "bg-gray-600"
                            }`}
                          >
                            {request.method}
                          </span>
                          <span className="text-sm text-gray-800">
                            {request.name}
                          </span>
                        </div>

                        <div className="dropdown dropdown-end">
                          <button
                            tabIndex={0}
                            className="opacity-0 group-hover:opacity-100 p-1 hover:bg-gray-200 rounded"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <MoreVertical className="w-3 h-3 text-gray-500" />
                          </button>
                          <ul
                            tabIndex={0}
                            className="dropdown-content menu bg-base-100 rounded-box z-[1] w-48 p-2 shadow-lg border border-base-300"
                          >
                            <li>
                              <a
                                onClick={() =>
                                  onRenameRequest(collection.id, request.id)
                                }
                                className="flex items-center gap-2"
                              >
                                <Edit className="w-4 h-4" />
                                Rename
                              </a>
                            </li>
                            <li>
                              <a
                                onClick={() =>
                                  onCloneRequest(collection.id, request.id)
                                }
                                className="flex items-center gap-2"
                              >
                                <Copy className="w-4 h-4" />
                                Clone
                              </a>
                            </li>
                            <li>
                              <a
                                onClick={() => onRunRequest(request)}
                                className="flex items-center gap-2"
                              >
                                <Play className="w-4 h-4" />
                                Run
                              </a>
                            </li>
                            <li>
                              <a
                                onClick={() => onGenerateCode(request)}
                                className="flex items-center gap-2"
                              >
                                <Code className="w-4 h-4" />
                                Generate Code
                              </a>
                            </li>
                            <div className="divider my-1"></div>
                            <li>
                              <a
                                onClick={() =>
                                  onDeleteRequest(collection.id, request.id)
                                }
                                className="flex items-center gap-2 text-red-600"
                              >
                                <Trash2 className="w-4 h-4" />
                                Delete
                              </a>
                            </li>
                          </ul>
                        </div>
                      </div>
                    ))}
                  </div>
                </details>
              </div>
            ))
          ) : searchKeyword.trim() ? (
            <div className="text-center py-8">
              <div className="text-gray-400 mb-2">
                <Search className="w-8 h-8 mx-auto" />
              </div>
              <p className="text-sm text-gray-500">
                未找到匹配 "{searchKeyword}" 的API请求
              </p>
            </div>
          ) : collections.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-sm text-gray-500">
                还没有API集合，点击上方按钮创建吧
              </p>
            </div>
          ) : null}
        </div>
      </div>

      {/* 第三行：设置和版本信息 */}
      <div className="border-t border-base-300 p-4">
        <div className="flex items-center justify-between">
          <div className="text-xs text-base-content/70">
            <div>版本 v1.0.0</div>
          </div>
          <button className="btn btn-ghost btn-sm btn-square">
            <Settings className="w-5 h-5" />
          </button>
        </div>
      </div>
    </aside>
  );
}