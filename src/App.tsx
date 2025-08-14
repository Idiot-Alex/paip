import { useState } from "react";
import reactLogo from "./assets/react.svg";
import { invoke } from "@tauri-apps/api/core";
import {
  Plus,
  ChevronRight,
  MoreVertical,
  Settings,
  FolderOpen,
  Search,
} from "lucide-react";
import Navbar from "./components/Navbar";
import "./App.css";

interface ApiRequest {
  id: string;
  name: string;
  method: string;
  url: string;
}

interface Collection {
  id: string;
  name: string;
  filePath: string;
  requests: ApiRequest[];
}

function App() {
  const [greetMsg, setGreetMsg] = useState("");
  const [name, setName] = useState("");
  const [collections, setCollections] = useState<Collection[]>([]);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newCollectionName, setNewCollectionName] = useState("");
  const [newCollectionPath, setNewCollectionPath] = useState("");
  const [searchKeyword, setSearchKeyword] = useState("");

  // 搜索过滤功能
  const filteredCollections = collections.map((collection) => {
    if (!searchKeyword.trim()) {
      return collection;
    }

    const keyword = searchKeyword.toLowerCase().trim();
    
    // 过滤API请求
    const filteredRequests = collection.requests.filter((request) =>
      request.name.toLowerCase().includes(keyword) ||
      request.url.toLowerCase().includes(keyword) ||
      request.method.toLowerCase().includes(keyword)
    );

    // 如果collection名称匹配或者有匹配的API请求，则显示该collection
    const collectionMatches = collection.name.toLowerCase().includes(keyword);
    
    if (collectionMatches || filteredRequests.length > 0) {
      return {
        ...collection,
        requests: collectionMatches ? collection.requests : filteredRequests
      };
    }
    
    return null;
  }).filter(Boolean) as Collection[];

  async function greet() {
    // Learn more about Tauri commands at https://tauri.app/develop/calling-rust/
    setGreetMsg(await invoke("greet", { name }));
  }

  const addCollection = async () => {
    if (newCollectionName.trim() && newCollectionPath.trim()) {
      try {
        const newCollection: Collection = {
          id: Date.now().toString(),
          name: newCollectionName.trim(),
          filePath: newCollectionPath.trim(),
          requests: [],
        };

        // 调用 Tauri 接口创建本地 JSON 文件
        await invoke("create_collection_file", {
          filePath: newCollectionPath.trim(),
          collection: newCollection,
        });

        setCollections([...collections, newCollection]);
        setNewCollectionName("");
        setNewCollectionPath("");
        setShowCreateModal(false);
      } catch (error) {
        console.error("创建 collection 失败:", error);
        // 这里可以添加错误提示
      }
    }
  };

  const selectDirectory = async () => {
    try {
      const selected = (await invoke("select_directory")) as string;
      if (selected) {
        const fileName = newCollectionName.trim() || "collection";
        setNewCollectionPath(`${selected}/${fileName}.json`);
      }
    } catch (error) {
      console.error("选择目录失败:", error);
    }
  };

  const addApiRequest = async (collectionId: string) => {
    const newRequest: ApiRequest = {
      id: `${collectionId}-${Date.now()}`,
      name: "新建请求",
      method: "GET",
      url: "/api/example",
    };

    const updatedCollections = collections.map((collection) =>
      collection.id === collectionId
        ? { ...collection, requests: [...collection.requests, newRequest] }
        : collection,
    );

    // 找到更新的collection并保存到文件
    const updatedCollection = updatedCollections.find(
      (c) => c.id === collectionId,
    );
    if (updatedCollection) {
      try {
        await invoke("save_collection", {
          filePath: updatedCollection.filePath,
          collection: updatedCollection,
        });
        setCollections(updatedCollections);
      } catch (error) {
        console.error("保存 API 请求失败:", error);
      }
    }
  };

  return (
    <div className="drawer lg:drawer-open">
      <input id="drawer-toggle" type="checkbox" className="drawer-toggle" />

      {/* Drawer content - main content area */}
      <div className="drawer-content flex flex-col">
        <Navbar />

        {/* Main content */}
        <main className="flex-1 p-6 lg:p-8">
          <div className="max-w-4xl mx-auto">
            <div className="hero min-h-screen">
              <div className="hero-content text-center">
                <div className="max-w-md">
                  <h1 className="text-5xl font-bold mb-8">
                    Welcome to Tauri + React
                  </h1>

                  <div className="flex justify-center gap-6 mb-8">
                    <a
                      href="https://vitejs.dev"
                      target="_blank"
                      className="transition-transform hover:scale-110"
                    >
                      <img
                        src="/vite.svg"
                        className="w-16 h-16"
                        alt="Vite logo"
                      />
                    </a>
                    <a
                      href="https://tauri.app"
                      target="_blank"
                      className="transition-transform hover:scale-110"
                    >
                      <img
                        src="/tauri.svg"
                        className="w-16 h-16"
                        alt="Tauri logo"
                      />
                    </a>
                    <a
                      href="https://reactjs.org"
                      target="_blank"
                      className="transition-transform hover:scale-110"
                    >
                      <img
                        src={reactLogo}
                        className="w-16 h-16"
                        alt="React logo"
                      />
                    </a>
                  </div>

                  <p className="mb-8 text-lg">
                    Click on the Tauri, Vite, and React logos to learn more.
                  </p>

                  <form
                    className="card bg-base-100 shadow-xl p-6"
                    onSubmit={(e) => {
                      e.preventDefault();
                      greet();
                    }}
                  >
                    <div className="form-control gap-4">
                      <input
                        type="text"
                        placeholder="Enter a name..."
                        className="input input-bordered input-primary w-full"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                      />
                      <button type="submit" className="btn btn-primary">
                        Greet
                      </button>
                    </div>
                  </form>

                  {greetMsg && (
                    <div className="alert alert-success mt-6">
                      <span>{greetMsg}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>

      {/* Drawer sidebar */}
      <div className="drawer-side">
        <label
          htmlFor="drawer-toggle"
          aria-label="close sidebar"
          className="drawer-overlay"
        ></label>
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
                      onClick={() => setShowCreateModal(true)}
                      className="flex items-center gap-2"
                    >
                      <Plus className="w-4 h-4" />
                      Create Collection
                    </a>
                  </li>
                  <li>
                    <a
                      onClick={() => {
                        // TODO: 实现打开 Collection 的逻辑
                        console.log("Open collection clicked");
                      }}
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
            <div className="space-y-2">
              {/* 添加新集合按钮 */}
              <div className="mb-4">
                <button
                  className="btn btn-outline btn-sm w-full"
                  onClick={() => setShowCreateModal(true)}
                >
                  <Plus className="w-4 h-4" />
                  Create Collection
                </button>
              </div>

              {/* 搜索框 */}
              <div className="mb-4">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    type="text"
                    placeholder="搜索API请求..."
                    className="input input-bordered input-sm w-full pl-9"
                    value={searchKeyword}
                    onChange={(e) => setSearchKeyword(e.target.value)}
                  />
                </div>
              </div>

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
                        <button className="opacity-0 group-hover:opacity-100 p-1 hover:bg-gray-200 rounded">
                          <MoreVertical className="w-3 h-3 text-gray-500" />
                        </button>
                      </summary>
                      <div className="ml-4 mt-0.5">
                        {/* API 请求列表 */}
                        {collection.requests.map((request) => (
                          <div
                            key={request.id}
                            className="flex items-center gap-2 px-2 py-1.5 hover:bg-gray-100 cursor-pointer rounded ml-1"
                          >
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
                        ))}

                        {/* 添加新请求按钮 */}
                        <button
                          className="flex items-center gap-2 px-2 py-1.5 w-full text-left hover:bg-gray-100 text-gray-600 text-sm ml-1 rounded"
                          onClick={() => addApiRequest(collection.id)}
                        >
                          <Plus className="w-3 h-3" />
                          新建请求
                        </button>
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
      </div>

      {/* 创建 Collection 弹窗 */}
      {showCreateModal && (
        <div className="modal modal-open">
          <div className="modal-box">
            <h3 className="font-bold text-lg mb-4">新建 Collection</h3>

            <div className="form-control w-full mb-4">
              <label className="label">
                <span className="label-text">Collection 名称</span>
              </label>
              <input
                type="text"
                placeholder="请输入 Collection 名称"
                className="input input-bordered w-full"
                value={newCollectionName}
                onChange={(e) => setNewCollectionName(e.target.value)}
              />
            </div>

            <div className="form-control w-full mb-6">
              <label className="label">
                <span className="label-text">本地存放目录</span>
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="请选择存放目录"
                  className="input input-bordered flex-1"
                  value={newCollectionPath}
                  onChange={(e) => setNewCollectionPath(e.target.value)}
                />
                <button className="btn btn-outline" onClick={selectDirectory}>
                  <FolderOpen className="w-4 h-4" />
                  选择
                </button>
              </div>
              <label className="label">
                <span className="label-text-alt text-gray-500">
                  将在该目录下创建 JSON 文件存储 API 配置
                </span>
              </label>
            </div>

            <div className="modal-action">
              <button
                className="btn btn-ghost"
                onClick={() => {
                  setShowCreateModal(false);
                  setNewCollectionName("");
                  setNewCollectionPath("");
                }}
              >
                取消
              </button>
              <button
                className="btn btn-primary"
                onClick={addCollection}
                disabled={
                  !newCollectionName.trim() || !newCollectionPath.trim()
                }
              >
                创建
              </button>
            </div>
          </div>
          <div
            className="modal-backdrop"
            onClick={() => {
              setShowCreateModal(false);
              setNewCollectionName("");
              setNewCollectionPath("");
            }}
          ></div>
        </div>
      )}
    </div>
  );
}

export default App;
