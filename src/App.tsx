import { useState } from "react";
import { invoke } from "@tauri-apps/api/core";
import { Collection, ApiRequest, RequestType } from "./types";
import Navbar from "./components/Navbar";
import WelcomeScreen from "./components/WelcomeScreen";
import CollectionSidebar from "./components/CollectionSidebar";
import NewRequestModal from "./components/NewRequestModal";
import CreateCollectionModal from "./components/CreateCollectionModal";
import RequestDetail from "./components/RequestDetail";
import "./App.css";

function App() {
  const [collections, setCollections] = useState<Collection[]>([]);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [searchKeyword, setSearchKeyword] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [showNewRequestModal, setShowNewRequestModal] = useState(false);
  const [selectedCollectionId, setSelectedCollectionId] = useState("");
  const [selectedRequest, setSelectedRequest] = useState<ApiRequest | null>(null);

  const addCollection = async (name: string, path: string) => {
    try {
      const newCollection: Collection = {
        id: Date.now().toString(),
        name: name,
        filePath: path,
        requests: [],
      };

      await invoke("create_collection_file", {
        filePath: path,
        collection: newCollection,
      });

      setCollections([...collections, newCollection]);
      setShowCreateModal(false);
      setErrorMessage("");
    } catch (error) {
      console.error("创建 collection 失败:", error);
      setErrorMessage(`创建 Collection 失败: ${error}`);
    }
  };

  const selectDirectory = async (name: string): Promise<string | null> => {
    try {
      const selected = (await invoke("select_directory")) as string;
      if (selected) {
        const fileName = name.trim() || "collection";
        return `${selected}/${fileName}.json`;
      }
      return null;
    } catch (error) {
      console.error("选择目录失败:", error);
      return null;
    }
  };

  const openCollection = async () => {
    try {
      const selectedFile = (await invoke("select_json_file")) as string;
      if (selectedFile) {
        const collection = (await invoke("load_collection", {
          filePath: selectedFile,
        })) as Collection;

        const existingIndex = collections.findIndex(
          (c) => c.filePath === selectedFile,
        );
        if (existingIndex !== -1) {
          const updatedCollections = [...collections];
          updatedCollections[existingIndex] = collection;
          setCollections(updatedCollections);
        } else {
          setCollections([...collections, collection]);
        }
        setErrorMessage("");
      }
    } catch (error) {
      console.error("打开 collection 失败:", error);
      setErrorMessage(`打开 Collection 失败: ${error}`);
    }
  };

  const removeCollection = (collectionId: string) => {
    const collectionToRemove = collections.find((c) => c.id === collectionId);
    if (
      collectionToRemove &&
      confirm(`确定要删除 Collection "${collectionToRemove.name}" 吗？`)
    ) {
      setCollections(collections.filter((c) => c.id !== collectionId));
    }
  };

  const parseCurlCommand = (curlCommand: string) => {
    const trimmed = curlCommand.trim();

    let method = "GET";
    if (trimmed.includes("-X ") || trimmed.includes("--request ")) {
      const methodMatch = trimmed.match(/(?:-X|--request)\s+([A-Z]+)/i);
      if (methodMatch) {
        method = methodMatch[1].toUpperCase();
      }
    } else if (trimmed.includes("-d ") || trimmed.includes("--data")) {
      method = "POST";
    }

    let url = "";
    const urlMatch = trimmed.match(
      /curl\s+(?:-[^\s]+\s+)*['"]?([^'"\s]+)['"]?/,
    );
    if (urlMatch) {
      url = urlMatch[1];
    }

    return { method, url };
  };

  const createNewRequest = async (data: {
    name: string;
    type: RequestType;
    method: string;
    url: string;
    curl: string;
  }) => {
    if (!selectedCollectionId) return;

    let method = data.method;
    let url = data.url;

    if (data.type === "curl") {
      const parsed = parseCurlCommand(data.curl);
      method = parsed.method;
      url = parsed.url;
    }

    const newRequest: ApiRequest = {
      id: `${selectedCollectionId}-${Date.now()}`,
      name: data.name,
      method: method,
      url: url,
    };

    const updatedCollections = collections.map((collection) =>
      collection.id === selectedCollectionId
        ? { ...collection, requests: [...collection.requests, newRequest] }
        : collection,
    );

    const updatedCollection = updatedCollections.find(
      (c) => c.id === selectedCollectionId,
    );
    if (updatedCollection) {
      try {
        await invoke("save_collection", {
          filePath: updatedCollection.filePath,
          collection: updatedCollection,
        });
        setCollections(updatedCollections);
        setShowNewRequestModal(false);
        setSelectedCollectionId("");
        setErrorMessage("");
      } catch (error) {
        console.error("保存 API 请求失败:", error);
        setErrorMessage(`保存 API 请求失败: ${error}`);
      }
    }
  };

  const renameRequest = async (collectionId: string, requestId: string) => {
    const collection = collections.find((c) => c.id === collectionId);
    if (!collection) return;

    const request = collection.requests.find((r) => r.id === requestId);
    if (!request) return;

    const newName = prompt("请输入新的请求名称:", request.name);
    if (newName && newName.trim() && newName.trim() !== request.name) {
      const updatedRequests = collection.requests.map((r) =>
        r.id === requestId ? { ...r, name: newName.trim() } : r,
      );
      const updatedCollection = { ...collection, requests: updatedRequests };

      try {
        await invoke("save_collection", {
          filePath: updatedCollection.filePath,
          collection: updatedCollection,
        });
        setCollections(
          collections.map((c) =>
            c.id === collectionId ? updatedCollection : c,
          ),
        );
        setErrorMessage("");
      } catch (error) {
        console.error("重命名请求失败:", error);
        setErrorMessage(`重命名请求失败: ${error}`);
      }
    }
  };

  const cloneRequest = async (collectionId: string, requestId: string) => {
    const collection = collections.find((c) => c.id === collectionId);
    if (!collection) return;

    const request = collection.requests.find((r) => r.id === requestId);
    if (!request) return;

    const clonedRequest: ApiRequest = {
      ...request,
      id: `${collectionId}-${Date.now()}`,
      name: `${request.name} (Copy)`,
    };

    const updatedCollection = {
      ...collection,
      requests: [...collection.requests, clonedRequest],
    };

    try {
      await invoke("save_collection", {
        filePath: updatedCollection.filePath,
        collection: updatedCollection,
      });
      setCollections(
        collections.map((c) => (c.id === collectionId ? updatedCollection : c)),
      );
      setErrorMessage("");
    } catch (error) {
      console.error("克隆请求失败:", error);
      setErrorMessage(`克隆请求失败: ${error}`);
    }
  };

  const deleteRequest = async (collectionId: string, requestId: string) => {
    const collection = collections.find((c) => c.id === collectionId);
    if (!collection) return;

    const request = collection.requests.find((r) => r.id === requestId);
    if (!request) return;

    if (confirm(`确定要删除请求 "${request.name}" 吗？`)) {
      const updatedCollection = {
        ...collection,
        requests: collection.requests.filter((r) => r.id !== requestId),
      };

      try {
        await invoke("save_collection", {
          filePath: updatedCollection.filePath,
          collection: updatedCollection,
        });
        setCollections(
          collections.map((c) =>
            c.id === collectionId ? updatedCollection : c,
          ),
        );
        setErrorMessage("");
      } catch (error) {
        console.error("删除请求失败:", error);
        setErrorMessage(`删除请求失败: ${error}`);
      }
    }
  };

  const runRequest = (request: ApiRequest) => {
    console.log("运行请求:", request);
  };

  const generateCode = (request: ApiRequest) => {
    console.log("生成代码:", request);
  };

  const renameCollection = async (collectionId: string) => {
    const collection = collections.find((c) => c.id === collectionId);
    if (!collection) return;

    const newName = prompt("请输入新的 Collection 名称:", collection.name);
    if (newName && newName.trim() && newName.trim() !== collection.name) {
      const updatedCollection = { ...collection, name: newName.trim() };
      try {
        await invoke("save_collection", {
          filePath: updatedCollection.filePath,
          collection: updatedCollection,
        });
        setCollections(
          collections.map((c) =>
            c.id === collectionId ? updatedCollection : c,
          ),
        );
        setErrorMessage("");
      } catch (error) {
        console.error("重命名 Collection 失败:", error);
        setErrorMessage(`重命名 Collection 失败: ${error}`);
      }
    }
  };

  const handleNewRequest = (collectionId: string) => {
    setSelectedCollectionId(collectionId);
    setShowNewRequestModal(true);
  };

  const handleRequestSelect = (request: ApiRequest) => {
    setSelectedRequest(request);
  };

  const handleRequestUpdate = (updatedRequest: ApiRequest) => {
    const collection = collections.find(c => 
      c.requests.some(r => r.id === updatedRequest.id)
    );
    if (!collection) return;

    const updatedCollection = {
      ...collection,
      requests: collection.requests.map(r => 
        r.id === updatedRequest.id ? updatedRequest : r
      )
    };

    // Update collections state
    setCollections(collections.map(c => 
      c.id === collection.id ? updatedCollection : c
    ));
    
    // Update selected request
    setSelectedRequest(updatedRequest);
    
    // Save to file
    invoke("save_collection", {
      filePath: updatedCollection.filePath,
      collection: updatedCollection,
    }).catch(error => {
      console.error("保存请求更新失败:", error);
      setErrorMessage(`保存请求更新失败: ${error}`);
    });
  };

  return (
    <div className="drawer lg:drawer-open">
      <input id="drawer-toggle" type="checkbox" className="drawer-toggle" />

      {/* Drawer content - main content area */}
      <div className="drawer-content flex flex-col">
        <Navbar />
        {selectedRequest ? (
          <RequestDetail 
            request={selectedRequest}
            onRun={runRequest}
            onUpdate={handleRequestUpdate}
          />
        ) : (
          <WelcomeScreen
            onCreateCollection={() => setShowCreateModal(true)}
            onOpenCollection={openCollection}
          />
        )}
      </div>

      {/* Drawer sidebar */}
      <div className="drawer-side">
        <label
          htmlFor="drawer-toggle"
          aria-label="close sidebar"
          className="drawer-overlay"
        ></label>
        <CollectionSidebar
          collections={collections}
          searchKeyword={searchKeyword}
          selectedRequest={selectedRequest}
          onSearchChange={setSearchKeyword}
          onCreateCollection={() => setShowCreateModal(true)}
          onOpenCollection={openCollection}
          onNewRequest={handleNewRequest}
          onRequestSelect={handleRequestSelect}
          onRenameCollection={renameCollection}
          onRemoveCollection={removeCollection}
          onRenameRequest={renameRequest}
          onCloneRequest={cloneRequest}
          onDeleteRequest={deleteRequest}
          onRunRequest={runRequest}
          onGenerateCode={generateCode}
          errorMessage={errorMessage}
          onClearError={() => setErrorMessage("")}
        />
      </div>

      {/* Modals */}
      <CreateCollectionModal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        onSubmit={addCollection}
        onSelectDirectory={selectDirectory}
      />

      <NewRequestModal
        isOpen={showNewRequestModal}
        onClose={() => {
          setShowNewRequestModal(false);
          setSelectedCollectionId("");
        }}
        onSubmit={createNewRequest}
      />
    </div>
  );
}

export default App;