import { useState } from "react";
import { ApiRequest } from "../types";
import { Play, Send, MoreVertical, Code, Eye, History } from "lucide-react";

interface RequestDetailProps {
  request: ApiRequest;
  onRun: (request: ApiRequest) => void;
  onUpdate: (updatedRequest: ApiRequest) => void;
}

export default function RequestDetail({
  request,
  onRun,
  onUpdate,
}: RequestDetailProps) {
  const [activeTab, setActiveTab] = useState<"params" | "headers" | "body" | "auth">("params");
  const [url, setUrl] = useState(request.url);
  const [method, setMethod] = useState(request.method);

  const handleUrlChange = (newUrl: string) => {
    setUrl(newUrl);
    onUpdate({ ...request, url: newUrl });
  };

  const handleMethodChange = (newMethod: string) => {
    setMethod(newMethod);
    onUpdate({ ...request, method: newMethod });
  };

  const getMethodColor = (method: string) => {
    switch (method) {
      case "GET":
        return "text-green-600 bg-green-50 border-green-200";
      case "POST":
        return "text-purple-600 bg-purple-50 border-purple-200";
      case "PUT":
        return "text-blue-600 bg-blue-50 border-blue-200";
      case "DELETE":
        return "text-red-600 bg-red-50 border-red-200";
      case "PATCH":
        return "text-orange-600 bg-orange-50 border-orange-200";
      default:
        return "text-gray-600 bg-gray-50 border-gray-200";
    }
  };

  return (
    <div className="flex-1 flex flex-col h-full">
      {/* Header */}
      <div className="border-b border-base-300 p-4">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold">{request.name}</h1>
            <div className="dropdown dropdown-end">
              <button tabIndex={0} className="btn btn-ghost btn-sm btn-square">
                <MoreVertical className="w-4 h-4" />
              </button>
              <ul tabIndex={0} className="dropdown-content menu bg-base-100 rounded-box z-[1] w-52 p-2 shadow-lg border border-base-300">
                <li>
                  <a className="flex items-center gap-2">
                    <Code className="w-4 h-4" />
                    Generate Code
                  </a>
                </li>
                <li>
                  <a className="flex items-center gap-2">
                    <Eye className="w-4 h-4" />
                    View in Browser
                  </a>
                </li>
                <li>
                  <a className="flex items-center gap-2">
                    <History className="w-4 h-4" />
                    Request History
                  </a>
                </li>
              </ul>
            </div>
          </div>
          <button
            className="btn btn-primary gap-2"
            onClick={() => onRun(request)}
          >
            <Send className="w-4 h-4" />
            Send
          </button>
        </div>

        {/* URL Input */}
        <div className="flex items-center gap-2">
          <select
            className={`select select-bordered select-sm w-24 ${getMethodColor(method)}`}
            value={method}
            onChange={(e) => handleMethodChange(e.target.value)}
          >
            <option value="GET">GET</option>
            <option value="POST">POST</option>
            <option value="PUT">PUT</option>
            <option value="DELETE">DELETE</option>
            <option value="PATCH">PATCH</option>
            <option value="HEAD">HEAD</option>
            <option value="OPTIONS">OPTIONS</option>
          </select>
          <input
            type="text"
            className="input input-bordered flex-1"
            placeholder="Enter request URL"
            value={url}
            onChange={(e) => handleUrlChange(e.target.value)}
          />
          <button
            className="btn btn-outline btn-sm gap-2"
            onClick={() => onRun(request)}
          >
            <Play className="w-4 h-4" />
            Send
          </button>
        </div>
      </div>

      {/* Request Configuration */}
      <div className="flex-1 flex flex-col">
        {/* Tabs */}
        <div className="tabs tabs-bordered border-b border-base-300">
          <button
            className={`tab ${activeTab === "params" ? "tab-active" : ""}`}
            onClick={() => setActiveTab("params")}
          >
            Params
          </button>
          <button
            className={`tab ${activeTab === "headers" ? "tab-active" : ""}`}
            onClick={() => setActiveTab("headers")}
          >
            Headers
          </button>
          <button
            className={`tab ${activeTab === "body" ? "tab-active" : ""}`}
            onClick={() => setActiveTab("body")}
          >
            Body
          </button>
          <button
            className={`tab ${activeTab === "auth" ? "tab-active" : ""}`}
            onClick={() => setActiveTab("auth")}
          >
            Auth
          </button>
        </div>

        {/* Tab Content */}
        <div className="flex-1 p-4">
          {activeTab === "params" && (
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-medium">Query Parameters</h3>
                <button className="btn btn-outline btn-sm">Add Parameter</button>
              </div>
              <div className="space-y-2">
                <div className="grid grid-cols-12 gap-2 text-sm font-medium text-gray-600">
                  <div className="col-span-5">Key</div>
                  <div className="col-span-5">Value</div>
                  <div className="col-span-2">Actions</div>
                </div>
                <div className="text-center py-8 text-gray-500">
                  No parameters added yet
                </div>
              </div>
            </div>
          )}

          {activeTab === "headers" && (
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-medium">Headers</h3>
                <button className="btn btn-outline btn-sm">Add Header</button>
              </div>
              <div className="space-y-2">
                <div className="grid grid-cols-12 gap-2 text-sm font-medium text-gray-600">
                  <div className="col-span-5">Key</div>
                  <div className="col-span-5">Value</div>
                  <div className="col-span-2">Actions</div>
                </div>
                <div className="text-center py-8 text-gray-500">
                  No headers added yet
                </div>
              </div>
            </div>
          )}

          {activeTab === "body" && (
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-medium">Request Body</h3>
                <select className="select select-bordered select-sm">
                  <option>JSON</option>
                  <option>Form Data</option>
                  <option>Raw Text</option>
                  <option>Binary</option>
                </select>
              </div>
              <textarea
                className="textarea textarea-bordered w-full h-64"
                placeholder="Enter request body..."
              />
            </div>
          )}

          {activeTab === "auth" && (
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-medium">Authentication</h3>
                <select className="select select-bordered select-sm">
                  <option>No Auth</option>
                  <option>Bearer Token</option>
                  <option>Basic Auth</option>
                  <option>API Key</option>
                </select>
              </div>
              <div className="text-center py-8 text-gray-500">
                No authentication configured
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Response Section */}
      <div className="border-t border-base-300 flex-1 min-h-0">
        <div className="p-4">
          <h3 className="text-lg font-medium mb-4">Response</h3>
          <div className="bg-gray-50 rounded-lg p-4 h-64">
            <div className="text-center text-gray-500 mt-20">
              Click "Send" to see the response
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}