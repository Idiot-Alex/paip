import { useState } from "react";
import reactLogo from "./assets/react.svg";
import { invoke } from "@tauri-apps/api/core";
import "./App.css";

function App() {
  const [greetMsg, setGreetMsg] = useState("");
  const [name, setName] = useState("");

  async function greet() {
    // Learn more about Tauri commands at https://tauri.app/develop/calling-rust/
    setGreetMsg(await invoke("greet", { name }));
  }

  return (
    <div className="drawer lg:drawer-open">
      <input id="drawer-toggle" type="checkbox" className="drawer-toggle" />
      
      {/* Drawer content - main content area */}
      <div className="drawer-content flex flex-col">
        {/* Navbar */}
        <div className="navbar bg-base-200 shadow-sm lg:hidden">
          <div className="flex-none">
            <label htmlFor="drawer-toggle" className="btn btn-square btn-ghost">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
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
                  <h1 className="text-5xl font-bold mb-8">Welcome to Tauri + React</h1>
                  
                  <div className="flex justify-center gap-6 mb-8">
                    <a href="https://vitejs.dev" target="_blank" className="transition-transform hover:scale-110">
                      <img src="/vite.svg" className="w-16 h-16" alt="Vite logo" />
                    </a>
                    <a href="https://tauri.app" target="_blank" className="transition-transform hover:scale-110">
                      <img src="/tauri.svg" className="w-16 h-16" alt="Tauri logo" />
                    </a>
                    <a href="https://reactjs.org" target="_blank" className="transition-transform hover:scale-110">
                      <img src={reactLogo} className="w-16 h-16" alt="React logo" />
                    </a>
                  </div>
                  
                  <p className="mb-8 text-lg">Click on the Tauri, Vite, and React logos to learn more.</p>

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
        <label htmlFor="drawer-toggle" aria-label="close sidebar" className="drawer-overlay"></label>
        <aside className="min-h-full w-64 bg-base-200 text-base-content">
          <div className="p-4">
            <h2 className="text-2xl font-bold mb-6">菜单</h2>
            <ul className="menu w-full">
              <li>
                <a className="mb-2">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2H5a2 2 0 00-2-2z" />
                  </svg>
                  首页
                </a>
              </li>
              <li>
                <a className="mb-2">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                  </svg>
                  数据
                </a>
              </li>
              <li>
                <a className="mb-2">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                  设置
                </a>
              </li>
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}

export default App;
