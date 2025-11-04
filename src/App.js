import React, { useState, useEffect } from "react";

function App() {
  const [currentPage, setCurrentPage] = useState("login");
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [username, setUsername] = useState("");
  const [inputName, setInputName] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [sortOrder, setSortOrder] = useState("newest");

  // --- localStorageからイベントデータ読込 ---
  const [events, setEvents] = useState(() => {
    const saved = localStorage.getItem("events");
    return saved
      ? JSON.parse(saved)
      : [
          {
            id: 1,
            title: "地域清掃ボランティア",
            date: "2025-11-10",
            location: "中央公園",
            organizer: "田中 太郎",
            summary: "地域の公園をきれいにする活動です。",
            description:
              "地域の中央公園周辺を中心に清掃活動を行います。動きやすい服装でお越しください！",
            password: "machikone",
            joinedBy: [],
            createdBy: "田中 太郎",
          },
        ];
  });

  // --- localStorage保存 ---
  useEffect(() => {
    localStorage.setItem("events", JSON.stringify(events));
  }, [events]);

  useEffect(() => {
    const savedUser = localStorage.getItem("username");
    if (savedUser) {
      setUsername(savedUser);
      setCurrentPage("list");
    }
  }, []);

  // --- ログイン処理 ---
  const handleLogin = (e) => {
    e.preventDefault();
    if (!inputName.trim()) {
      alert("名前を入力してください。");
      return;
    }
    setUsername(inputName.trim());
    localStorage.setItem("username", inputName.trim());
    setCurrentPage("list");
  };

  // --- ログアウト処理 ---
  const handleLogout = () => {
    localStorage.removeItem("username");
    setUsername("");
    setCurrentPage("login");
  };

  // --- 参加トグル ---
  const toggleJoin = (id) => {
    setEvents((prev) =>
      prev.map((event) => {
        if (event.id !== id) return event;
        const alreadyJoined = event.joinedBy.includes(username);
        return {
          ...event,
          joinedBy: alreadyJoined
            ? event.joinedBy.filter((n) => n !== username)
            : [...event.joinedBy, username],
        };
      })
    );
  };

  // --- イベント作成 ---
  const [newEvent, setNewEvent] = useState({
    title: "",
    date: "",
    location: "",
    organizer: "",
    summary: "",
    description: "",
    password: "",
  });

  const handleCreateEvent = (e) => {
    e.preventDefault();
    if (!newEvent.title || !newEvent.date || !newEvent.organizer) {
      alert("タイトル・日付・主催者は必須です。");
      return;
    }
    if (!newEvent.password) {
      alert("共通パスワードを入力してください。");
      return;
    }
    const newId = events.length + 1;
    setEvents([
      ...events,
      {
        id: newId,
        ...newEvent,
        joinedBy: [],
        createdBy: username,
      },
    ]);
    setNewEvent({
      title: "",
      date: "",
      location: "",
      organizer: "",
      summary: "",
      description: "",
      password: "",
    });
  };

  // --- 編集関連 ---
  const handleEditCheck = (event) => {
    const inputPw = prompt("共通パスワードを入力してください");
    if (inputPw === event.password) {
      setSelectedEvent(event);
      setCurrentPage("edit");
    } else {
      alert("パスワードが違います。");
    }
  };

  const handleEditSave = (updatedEvent) => {
    setEvents((prev) =>
      prev.map((ev) => (ev.id === updatedEvent.id ? updatedEvent : ev))
    );
    setSelectedEvent(null);
    setCurrentPage("list");
  };

  // --- ✅ 削除機能追加 ---
  const handleDeleteEvent = (event) => {
    const inputPw = prompt("共通パスワードを入力してください");
    if (inputPw === event.password) {
      if (window.confirm(`「${event.title}」を削除しますか？`)) {
        setEvents((prev) => prev.filter((e) => e.id !== event.id));
        setSelectedEvent(null);
        setCurrentPage("list");
      }
    } else {
      alert("パスワードが違います。削除できません。");
    }
  };

  const myEvents = events.filter((e) => e.createdBy === username);

  // --- 検索＆ソート ---
  const filteredEvents = events
    .filter((event) => {
      const term = searchTerm.toLowerCase();
      return (
        event.title.toLowerCase().includes(term) ||
        event.location.toLowerCase().includes(term) ||
        event.organizer.toLowerCase().includes(term)
      );
    })
    .sort((a, b) => {
      return sortOrder === "newest"
        ? new Date(b.date) - new Date(a.date)
        : new Date(a.date) - new Date(b.date);
    });

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header */}
      {currentPage !== "login" && (
        <header className="flex flex-col sm:flex-row justify-between items-center p-4 bg-white shadow gap-3 sm:gap-0">
          <h1
            onClick={() => {
              setCurrentPage("list");
              setSelectedEvent(null);
            }}
            className="text-2xl font-bold text-blue-600 cursor-pointer"
          >
            まちコネ
          </h1>
          <nav className="flex flex-wrap gap-2">
            <button
              className={`px-4 py-2 rounded-lg ${
                currentPage === "list"
                  ? "bg-blue-500 text-white"
                  : "bg-gray-200 hover:bg-gray-300"
              }`}
              onClick={() => {
                setCurrentPage("list");
                setSelectedEvent(null);
              }}
            >
              イベント一覧
            </button>
            <button
              className={`px-4 py-2 rounded-lg ${
                currentPage === "create"
                  ? "bg-blue-500 text-white"
                  : "bg-gray-200 hover:bg-gray-300"
              }`}
              onClick={() => setCurrentPage("create")}
            >
              イベント作成
            </button>
            <button
              onClick={handleLogout}
              className="bg-gray-200 hover:bg-gray-300 text-gray-700 px-4 py-2 rounded"
            >
              ログアウト
            </button>
          </nav>
        </header>
      )}

      {/* ログイン画面 */}
      {currentPage === "login" && (
        <div className="flex flex-col items-center justify-center h-screen bg-gray-50">
          <div className="bg-white p-10 rounded-2xl shadow w-80 text-center">
            <div className="mb-6">
              <h1 className="text-4xl font-extrabold text-blue-600">
                🏙️ まちコネ
              </h1>
              <p className="text-gray-500 mt-1">地域をつなぐイベントアプリ</p>
            </div>
            <h2 className="text-xl font-bold mb-4 text-gray-700">ログイン</h2>
            <form onSubmit={handleLogin}>
              <input
                type="text"
                placeholder="お名前を入力"
                value={inputName}
                onChange={(e) => setInputName(e.target.value)}
                className="w-full border rounded p-2 mb-4"
              />
              <button
                type="submit"
                className="w-full bg-blue-500 hover:bg-blue-600 text-white py-2 rounded font-semibold"
              >
                ログイン
              </button>
            </form>
          </div>
        </div>
      )}

      {/* イベント一覧 */}
      {currentPage === "list" && !selectedEvent && (
        <div className="p-4">
          <div className="flex flex-col sm:flex-row justify-between mb-4 gap-3">
            <input
              type="text"
              placeholder="タイトル・場所・主催者で検索"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="border rounded p-2 w-full sm:w-2/3"
            />
            <select
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value)}
              className="border rounded p-2 w-full sm:w-1/3"
            >
              <option value="newest">新しい順</option>
              <option value="oldest">古い順</option>
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredEvents.map((event) => (
              <div
                key={event.id}
                className="bg-white p-4 md:p-6 rounded-xl shadow hover:shadow-md flex flex-col justify-between"
              >
                <div>
                  <h2 className="text-lg md:text-xl font-semibold mb-1">
                    {event.title}
                  </h2>
                  <p className="text-gray-600 text-sm md:text-base">
                    📅 {event.date}
                  </p>
                  <p className="text-gray-600 text-sm md:text-base">
                    📍 {event.location}
                  </p>
                  <p className="text-gray-600 text-sm md:text-base">
                    👤 主催：{event.organizer}
                  </p>
                  <p className="mt-2 text-gray-700 text-sm">{event.summary}</p>
                  <p className="text-gray-600 mt-2">
                    👥 参加者：{event.joinedBy.length}人
                  </p>
                </div>
                <div className="flex justify-between mt-4">
                  <button
                    onClick={() => toggleJoin(event.id)}
                    className={`px-3 py-1 rounded font-semibold ${
                      event.joinedBy.includes(username)
                        ? "bg-green-500 hover:bg-green-600 text-white"
                        : "bg-blue-500 hover:bg-blue-600 text-white"
                    }`}
                  >
                    {event.joinedBy.includes(username)
                      ? "✅ 参加済み"
                      : "参加する"}
                  </button>
                  <button
                    onClick={() => {
                      setSelectedEvent(event);
                      setCurrentPage("detail");
                    }}
                    className="bg-gray-300 hover:bg-gray-400 text-gray-800 px-3 py-1 rounded"
                  >
                    詳細を見る
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* イベント詳細 */}
      {currentPage === "detail" && selectedEvent && (
        <div className="max-w-2xl mx-auto bg-white p-8 mt-8 rounded-2xl shadow">
          <h2 className="text-2xl font-bold mb-2">{selectedEvent.title}</h2>
          <p className="text-gray-600 mb-1">📅 {selectedEvent.date}</p>
          <p className="text-gray-600 mb-1">📍 {selectedEvent.location}</p>
          <p className="text-gray-600 mb-1">👤 主催：{selectedEvent.organizer}</p>
          <p className="text-gray-800 leading-relaxed whitespace-pre-line mb-4">
            {selectedEvent.description}
          </p>
          <p className="text-gray-700 mb-2">
            👥 現在の参加者：{selectedEvent.joinedBy.length}人
          </p>

          <div className="flex flex-wrap justify-between mt-6 gap-2">
            <button
              onClick={() => toggleJoin(selectedEvent.id)}
              className={`px-4 py-2 rounded font-semibold ${
                selectedEvent.joinedBy.includes(username)
                  ? "bg-green-500 hover:bg-green-600 text-white"
                  : "bg-blue-500 hover:bg-blue-600 text-white"
              }`}
            >
              {selectedEvent.joinedBy.includes(username)
                ? "✅ 参加済み"
                : "参加する"}
            </button>

            <button
              onClick={() => handleEditCheck(selectedEvent)}
              className="bg-yellow-400 hover:bg-yellow-500 text-white px-4 py-2 rounded"
            >
              編集
            </button>

            {/* ✅ 削除ボタン追加 */}
            <button
              onClick={() => handleDeleteEvent(selectedEvent)}
              className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded"
            >
              削除
            </button>

            <button
              onClick={() => {
                setSelectedEvent(null);
                setCurrentPage("list");
              }}
              className="bg-gray-300 hover:bg-gray-400 px-4 py-2 rounded"
            >
              ← 一覧に戻る
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
