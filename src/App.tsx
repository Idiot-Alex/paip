import { useState } from "react";
import reactLogo from "./assets/react.svg";
import { invoke } from "@tauri-apps/api/core";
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
        {/* Navbar */}
        <div className="navbar bg-base-200 shadow-sm lg:hidden">
          <div className="flex-none">
            <label htmlFor="drawer-toggle" className="btn btn-square btn-ghost">
              <svg
                className="w-6 h-6"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 6h16M4 12h16M4 18h16"
                />
              </svg>
            </label>
          </div>
          <div className="flex-1">
            <a className="btn btn-ghost text-xl">Papi</a>
          </div>
        </div>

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
                  <svg
                    className="w-4 h-4"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M12 4v16m8-8H4"
                    />
                  </svg>
                  新建 Collection
                </button>
              </div>

              {/* Collections */}
              {collections.map((collection) => (
                <div key={collection.id} className="mb-1">
                  <details className="group">
                    <summary className="flex items-center justify-between px-2 py-1.5 hover:bg-gray-100 cursor-pointer list-none rounded">
                      <div className="flex items-center gap-1.5">
                        <svg
                          className="w-3 h-3 transition-transform group-open:rotate-90 text-gray-500"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M9 5l7 7-7 7"
                          />
                        </svg>
                        <span className="text-sm text-gray-800 font-normal">
                          {collection.name}
                        </span>
                      </div>
                      <button className="opacity-0 group-hover:opacity-100 p-1 hover:bg-gray-200 rounded">
                        <svg
                          className="w-3 h-3 text-gray-500"
                          fill="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path d="M12 8c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm0 2c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm0 6c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z" />
                        </svg>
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
                        <svg
                          className="w-3 h-3"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M12 4v16m8-8H4"
                          />
                        </svg>
                        新建请求
                      </button>
                    </div>
                  </details>
                </div>
              ))}
            </div>
          </div>

          {/* 第三行：设置和版本信息 */}
          <div className="border-t border-base-300 p-4">
            <div className="flex items-center justify-between">
              <div className="text-xs text-base-content/70">
                <div>版本 v1.0.0</div>
              </div>
              <button className="btn btn-ghost btn-sm btn-square">
                <svg
                  className="w-5 h-5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
                  />
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                  />
                </svg>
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
                  <svg
                    className="w-4 h-4"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M5 19a2 2 0 01-2-2V7a2 2 0 012-2h4l2 2h4a2 2 0 012 2v1M5 19h14a2 2 0 002-2v-5a2 2 0 00-2-2H9a2 2 0 00-2-2H5a2 2 0 00-2 2v5a2 2 0 002 2z"
                    />
                  </svg>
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
