import React, { useState, useEffect } from 'react';
import { Upload, Download, Trash2, Eye, Code, Home } from 'lucide-react';

export default function CodePortfolio() {
  const [files, setFiles] = useState([]);
  const [selectedFile, setSelectedFile] = useState(null);
  const [showUpload, setShowUpload] = useState(false);
  const [description, setDescription] = useState('');
  const [filterLang, setFilterLang] = useState('all');

  // ファイル読み込み
  useEffect(() => {
    loadFiles();
  }, []);

  const loadFiles = async () => {
    try {
      const result = await window.storage.list('portfolio:');
      if (result && result.keys) {
        const loadedFiles = [];
        for (const key of result.keys) {
          const fileData = await window.storage.get(key);
          if (fileData) {
            loadedFiles.push(JSON.parse(fileData.value));
          }
        }
        setFiles(loadedFiles);
      }
    } catch (error) {
      console.log('ストレージからの読み込み開始');
    }
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (event) => {
      const content = event.target.result;
      const ext = file.name.split('.').pop().toLowerCase();
      
      const fileObj = {
        id: Date.now(),
        name: file.name,
        ext: ext,
        lang: getLanguage(ext),
        size: file.size,
        content: content,
        description: description,
        uploadDate: new Date().toLocaleDateString('ja-JP')
      };

      try {
        await window.storage.set(`portfolio:${fileObj.id}`, JSON.stringify(fileObj));
        setFiles([...files, fileObj]);
        setShowUpload(false);
        setDescription('');
        e.target.value = '';
      } catch (error) {
        alert('ファイルの保存に失敗しました');
      }
    };
    reader.readAsText(file);
  };

  const getLanguage = (ext) => {
    const langMap = {
      js: 'JavaScript', py: 'Python', java: 'Java', cpp: 'C++',
      c: 'C', cs: 'C#', php: 'PHP', rb: 'Ruby', go: 'Go',
      rs: 'Rust', ts: 'TypeScript', html: 'HTML', css: 'CSS',
      jsx: 'JSX', tsx: 'TSX', sql: 'SQL', sh: 'Bash'
    };
    return langMap[ext] || ext.toUpperCase();
  };

  const deleteFile = async (id) => {
    try {
      await window.storage.delete(`portfolio:${id}`);
      setFiles(files.filter(f => f.id !== id));
      if (selectedFile?.id === id) setSelectedFile(null);
    } catch (error) {
      alert('削除に失敗しました');
    }
  };

  const downloadFile = (file) => {
    const element = document.createElement('a');
    element.setAttribute('href', 'data:text/plain;charset=utf-8,' + encodeURIComponent(file.content));
    element.setAttribute('download', file.name);
    element.style.display = 'none';
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  const isPreviewable = (ext) => ['html', 'htm'].includes(ext);
  const languages = ['all', ...new Set(files.map(f => f.lang))];
  const filteredFiles = filterLang === 'all' ? files : files.filter(f => f.lang === filterLang);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white">
      {/* ヘッダー */}
      <div className="bg-black bg-opacity-50 border-b border-slate-700 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Code className="w-8 h-8 text-blue-400" />
            <h1 className="text-2xl font-bold">Code Portfolio</h1>
          </div>
          <button
            onClick={() => setShowUpload(true)}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded-lg transition-all"
          >
            <Upload className="w-5 h-5" />
            ファイル追加
          </button>
        </div>
      </div>

      {/* メインコンテンツ */}
      <div className="max-w-7xl mx-auto px-4 py-8">
        {selectedFile ? (
          // 詳細ビュー
          <div className="space-y-6">
            <button
              onClick={() => setSelectedFile(null)}
              className="flex items-center gap-2 text-slate-300 hover:text-white mb-4"
            >
              <Home className="w-4 h-4" />
              一覧に戻る
            </button>

            <div className="bg-slate-800 rounded-xl border border-slate-700 overflow-hidden">
              {/* ファイル情報 */}
              <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-6">
                <h2 className="text-3xl font-bold mb-2">{selectedFile.name}</h2>
                <div className="flex gap-4 flex-wrap">
                  <span className="bg-white bg-opacity-20 px-3 py-1 rounded-full text-sm">
                    {selectedFile.lang}
                  </span>
                  <span className="text-slate-100 text-sm">
                    {(selectedFile.size / 1024).toFixed(2)} KB
                  </span>
                  <span className="text-slate-100 text-sm">
                    📅 {selectedFile.uploadDate}
                  </span>
                </div>
              </div>

              {/* 説明 */}
              {selectedFile.description && (
                <div className="p-6 border-b border-slate-700">
                  <h3 className="text-sm font-semibold text-slate-300 mb-2">説明</h3>
                  <p className="text-slate-100">{selectedFile.description}</p>
                </div>
              )}

              {/* プレビュー */}
              {isPreviewable(selectedFile.ext) && (
                <div className="p-6 border-b border-slate-700">
                  <h3 className="text-sm font-semibold text-slate-300 mb-4 flex items-center gap-2">
                    <Eye className="w-4 h-4" />
                    プレビュー
                  </h3>
                  <div className="bg-white rounded-lg overflow-hidden border border-slate-600">
                    <iframe
                      srcDoc={selectedFile.content}
                      title="preview"
                      className="w-full h-96 border-none"
                      sandbox="allow-scripts"
                    />
                  </div>
                </div>
              )}

              {/* コード */}
              <div className="p-6">
                <h3 className="text-sm font-semibold text-slate-300 mb-4 flex items-center gap-2">
                  <Code className="w-4 h-4" />
                  ソースコード
                </h3>
                <pre className="bg-slate-900 p-4 rounded-lg overflow-x-auto border border-slate-700">
                  <code className="text-slate-100 text-sm font-mono whitespace-pre-wrap break-words">
                    {selectedFile.content}
                  </code>
                </pre>
              </div>

              {/* アクション */}
              <div className="p-6 bg-slate-700 bg-opacity-50 flex gap-4">
                <button
                  onClick={() => downloadFile(selectedFile)}
                  className="flex items-center gap-2 bg-green-600 hover:bg-green-700 px-4 py-2 rounded-lg transition-all"
                >
                  <Download className="w-5 h-5" />
                  ダウンロード
                </button>
                <button
                  onClick={() => {
                    deleteFile(selectedFile.id);
                  }}
                  className="flex items-center gap-2 bg-red-600 hover:bg-red-700 px-4 py-2 rounded-lg transition-all"
                >
                  <Trash2 className="w-5 h-5" />
                  削除
                </button>
              </div>
            </div>
          </div>
        ) : (
          <>
            {/* フィルタ */}
            <div className="mb-8">
              <h2 className="text-lg font-semibold mb-4">言語でフィルタ</h2>
              <div className="flex flex-wrap gap-2">
                {languages.map(lang => (
                  <button
                    key={lang}
                    onClick={() => setFilterLang(lang)}
                    className={`px-4 py-2 rounded-lg transition-all ${
                      filterLang === lang
                        ? 'bg-blue-600 text-white'
                        : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
                    }`}
                  >
                    {lang === 'all' ? 'すべて' : lang}
                  </button>
                ))}
              </div>
            </div>

            {/* ファイルグリッド */}
            {filteredFiles.length === 0 ? (
              <div className="text-center py-16">
                <Code className="w-16 h-16 text-slate-600 mx-auto mb-4" />
                <p className="text-slate-400 text-lg">
                  {files.length === 0 
                    ? 'まだファイルがありません' 
                    : 'この言語のファイルはありません'}
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredFiles.map(file => (
                  <div
                    key={file.id}
                    onClick={() => setSelectedFile(file)}
                    className="bg-slate-800 hover:bg-slate-750 border border-slate-700 rounded-xl p-4 cursor-pointer transition-all hover:border-blue-500 hover:shadow-lg hover:shadow-blue-500/20"
                  >
                    <div className="flex items-start justify-between mb-3">
                      <h3 className="text-lg font-semibold flex-1 break-all">{file.name}</h3>
                      <span className="bg-blue-600 text-xs px-2 py-1 rounded ml-2 whitespace-nowrap">
                        {file.lang}
                      </span>
                    </div>
                    {file.description && (
                      <p className="text-slate-400 text-sm mb-3 line-clamp-2">
                        {file.description}
                      </p>
                    )}
                    <div className="flex justify-between text-xs text-slate-500">
                      <span>{(file.size / 1024).toFixed(2)} KB</span>
                      <span>{file.uploadDate}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>

      {/* アップロードモーダル */}
      {showUpload && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-slate-800 rounded-xl p-8 max-w-md w-full border border-slate-700">
            <h2 className="text-2xl font-bold mb-6">ファイルをアップロード</h2>
            
            <div className="mb-6">
              <label className="block text-sm font-semibold mb-3">説明（オプション）</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="このファイルについての説明を入力..."
                className="w-full bg-slate-700 border border-slate-600 rounded-lg p-3 text-white placeholder-slate-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                rows="4"
              />
            </div>

            <div className="mb-6">
              <label className="block text-sm font-semibold mb-3">ファイルを選択</label>
              <input
                type="file"
                onChange={handleFileUpload}
                className="w-full"
                accept=".py,.js,.html,.css,.java,.cpp,.c,.cs,.php,.rb,.go,.rs,.ts,.jsx,.tsx,.sql,.sh,.txt"
              />
            </div>

            <button
              onClick={() => setShowUpload(false)}
              className="w-full bg-slate-700 hover:bg-slate-600 px-4 py-2 rounded-lg transition-all"
            >
              キャンセル
            </button>
          </div>
        </div>
      )}
    </div>
  );
}