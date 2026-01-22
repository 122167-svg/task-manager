import React, { useState, useEffect } from 'react';
import { Plus, Check, Trash2, Edit2, Calendar, Book, Target, AlertCircle, Repeat, TrendingUp, Brain, ArrowRight, BarChart3 } from 'lucide-react';

const CATEGORIES = ['鉄緑会', '学校宿題', 'テスト対策', '自主学習'];
const DEADLINE_TYPES = ['今日', '今週', '今月', '継続', '中長期プロジェクト'];
const SUBJECTS = ['数学', '英語', '化学', '物理', '国語', '古文', '漢文', '社会', 'その他'];

const SUBJECT_COLORS = {
  '数学': 'bg-blue-100 text-blue-800',
  '英語': 'bg-red-100 text-red-800',
  '化学': 'bg-green-100 text-green-800',
  '物理': 'bg-purple-100 text-purple-800',
  '国語': 'bg-yellow-100 text-yellow-800',
  '古文': 'bg-orange-100 text-orange-800',
  '漢文': 'bg-pink-100 text-pink-800',
  '社会': 'bg-indigo-100 text-indigo-800',
  'その他': 'bg-gray-100 text-gray-800'
};

const TEST_TEMPLATES = {
  '数学': ['過去問演習', '公式確認', '計算ミス見直し', '最終確認'],
  '英語': ['単語復習', '文法問題集', '長文読解', '最終確認'],
  '化学': ['教科書読み直し', '問題集復習', '実験まとめ', '最終確認'],
  '物理': ['公式確認', '問題集復習', '計算練習', '最終確認'],
  '国語': ['漢字確認', '文法復習', '読解練習', '最終確認'],
  '古文': ['古文単語', '文法確認', '読解練習', '最終確認'],
  '漢文': ['句法確認', '漢字復習', '読解練習', '最終確認'],
  '社会': ['教科書復習', '用語確認', '問題集', '最終確認'],
  'その他': ['復習', '問題演習', '確認', '最終確認']
};

const REPEAT_PATTERNS = [
  { label: '毎日', value: 'daily' },
  { label: '毎週月曜', value: 'weekly-1' },
  { label: '毎週火曜', value: 'weekly-2' },
  { label: '毎週水曜', value: 'weekly-3' },
  { label: '毎週木曜', value: 'weekly-4' },
  { label: '毎週金曜', value: 'weekly-5' },
  { label: '毎週土曜', value: 'weekly-6' },
  { label: '毎週日曜', value: 'weekly-0' }
];

const WEAKNESS_STATUSES = [
  { label: '📝 未対策', value: 'unaddressed', color: 'bg-gray-100 text-gray-800' },
  { label: '💡 対策検討中', value: 'planning', color: 'bg-yellow-100 text-yellow-800' },
  { label: '🚀 実行中', value: 'in_progress', color: 'bg-blue-100 text-blue-800' },
  { label: '✅ 克服済み', value: 'completed', color: 'bg-green-100 text-green-800' }
];

export default function ExamTaskManager() {
  const [tasks, setTasks] = useState([]);
  const [tests, setTests] = useState([]);
  const [recurringTasks, setRecurringTasks] = useState([]);
  const [weaknesses, setWeaknesses] = useState([]);
  const [view, setView] = useState('today');
  const [showAddTask, setShowAddTask] = useState(false);
  const [showAddTest, setShowAddTest] = useState(false);
  const [showAddRecurring, setShowAddRecurring] = useState(false);
  const [showAddWeakness, setShowAddWeakness] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [editingWeakness, setEditingWeakness] = useState(null);
  const [selectedWeakness, setSelectedWeakness] = useState(null);
  const [newTask, setNewTask] = useState({
    name: '',
    category: '自主学習',
    deadlineType: '今日',
    subject: '数学',
    completed: false,
    createdAt: new Date().toISOString()
  });
  const [newTest, setNewTest] = useState({
    name: '',
    subject: '数学',
    testDate: '',
    startDaysBefore: 7
  });
  const [newRecurring, setNewRecurring] = useState({
    name: '',
    category: '鉄緑会',
    subject: '数学',
    pattern: 'daily',
    time: ''
  });
  const [newWeakness, setNewWeakness] = useState({
    title: '',
    subject: '数学',
    description: '',
    solution: '',
    status: 'unaddressed',
    createdAt: new Date().toISOString()
  });

  useEffect(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    tests.forEach(test => {
      const testDate = new Date(test.testDate);
      testDate.setHours(0, 0, 0, 0);
      const daysDiff = Math.ceil((testDate - today) / (1000 * 60 * 60 * 24));
      
      if (daysDiff === test.startDaysBefore) {
        const tasksToAdd = TEST_TEMPLATES[test.subject].map((taskName, index) => ({
          name: `${test.name} - ${taskName}`,
          category: 'テスト対策',
          deadlineType: '今週',
          subject: test.subject,
          completed: false,
          createdAt: new Date().toISOString(),
          testId: test.id,
          id: Date.now() + index
        }));
        setTasks(prev => [...prev, ...tasksToAdd]);
      }
      
      if (daysDiff === 1) {
        const exists = tasks.some(t => t.testId === test.id && t.name.includes('最終確認'));
        if (!exists) {
          const finalTask = {
            name: `${test.name} - 最終確認`,
            category: 'テスト対策',
            deadlineType: '今日',
            subject: test.subject,
            completed: false,
            createdAt: new Date().toISOString(),
            testId: test.id,
            id: Date.now(),
            priority: 'high'
          };
          setTasks(prev => [...prev, finalTask]);
        }
      }
    });

    recurringTasks.forEach(recurring => {
      const shouldGenerate = recurring.pattern === 'daily' || 
        (recurring.pattern.startsWith('weekly-') && 
         today.getDay() === parseInt(recurring.pattern.split('-')[1]));
      
      if (shouldGenerate) {
        const existsToday = tasks.some(t => 
          t.recurringId === recurring.id && 
          new Date(t.createdAt).toDateString() === today.toDateString()
        );
        
        if (!existsToday) {
          const newTaskItem = {
            name: recurring.time ? `${recurring.name} (${recurring.time})` : recurring.name,
            category: recurring.category,
            deadlineType: '今日',
            subject: recurring.subject,
            completed: false,
            createdAt: new Date().toISOString(),
            recurringId: recurring.id,
            id: Date.now()
          };
          setTasks(prev => [...prev, newTaskItem]);
        }
      }
    });
  }, [tests, recurringTasks]);

  const addTask = () => {
    if (!newTask.name.trim()) return;
    setTasks([...tasks, { ...newTask, id: Date.now() }]);
    setNewTask({
      name: '',
      category: '自主学習',
      deadlineType: '今日',
      subject: '数学',
      completed: false,
      createdAt: new Date().toISOString()
    });
    setShowAddTask(false);
  };

  const addTest = () => {
    if (!newTest.name.trim() || !newTest.testDate) return;
    setTests([...tests, { ...newTest, id: Date.now() }]);
    setNewTest({ name: '', subject: '数学', testDate: '', startDaysBefore: 7 });
    setShowAddTest(false);
  };

  const addRecurring = () => {
    if (!newRecurring.name.trim()) return;
    setRecurringTasks([...recurringTasks, { ...newRecurring, id: Date.now() }]);
    setNewRecurring({ name: '', category: '鉄緑会', subject: '数学', pattern: 'daily', time: '' });
    setShowAddRecurring(false);
  };

  const addWeakness = () => {
    if (!newWeakness.title.trim()) return;
    setWeaknesses([...weaknesses, { ...newWeakness, id: Date.now() }]);
    setNewWeakness({ title: '', subject: '数学', description: '', solution: '', status: 'unaddressed', createdAt: new Date().toISOString() });
    setShowAddWeakness(false);
  };

  const updateTask = () => {
    if (!newTask.name.trim()) return;
    setTasks(tasks.map(task => task.id === editingTask.id ? { ...newTask, id: task.id } : task));
    setNewTask({
      name: '',
      category: '自主学習',
      deadlineType: '今日',
      subject: '数学',
      completed: false,
      createdAt: new Date().toISOString()
    });
    setEditingTask(null);
  };

  const updateWeakness = () => {
    if (!newWeakness.title.trim()) return;
    setWeaknesses(weaknesses.map(w => w.id === editingWeakness.id ? { ...newWeakness, id: w.id } : w));
    setNewWeakness({ title: '', subject: '数学', description: '', solution: '', status: 'unaddressed', createdAt: new Date().toISOString() });
    setEditingWeakness(null);
  };

  const convertWeaknessToTask = (weakness) => {
    if (!weakness.solution.trim()) {
      alert('対策案を入力してください');
      return;
    }
    
    const newTaskFromWeakness = {
      name: `弱点克服: ${weakness.title}`,
      category: '自主学習',
      deadlineType: '今週',
      subject: weakness.subject,
      completed: false,
      createdAt: new Date().toISOString(),
      weaknessId: weakness.id,
      id: Date.now()
    };
    
    setTasks([...tasks, newTaskFromWeakness]);
    setWeaknesses(weaknesses.map(w => w.id === weakness.id ? { ...w, status: 'in_progress' } : w));
    setSelectedWeakness(null);
  };

  const getDaysUntilTest = (testDate) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const test = new Date(testDate);
    test.setHours(0, 0, 0, 0);
    return Math.ceil((test - today) / (1000 * 60 * 60 * 24));
  };

  const getDaysSinceCreated = (createdAt) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const created = new Date(createdAt);
    created.setHours(0, 0, 0, 0);
    return Math.ceil((today - created) / (1000 * 60 * 60 * 24));
  };

  const getTodayTasks = () => {
    return tasks.filter(t => t.deadlineType === '今日' || t.deadlineType === '継続')
      .sort((a, b) => {
        if (a.priority === 'high' && b.priority !== 'high') return -1;
        if (a.priority !== 'high' && b.priority === 'high') return 1;
        return 0;
      });
  };

  const getCompletionRate = (taskList) => {
    if (taskList.length === 0) return 0;
    return Math.round((taskList.filter(t => t.completed).length / taskList.length) * 100);
  };

  const getUpcomingTests = () => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return tests.map(test => ({ ...test, daysUntil: getDaysUntilTest(test.testDate) }))
      .filter(test => test.daysUntil >= 0)
      .sort((a, b) => a.daysUntil - b.daysUntil);
  };

  const getWeeklyStats = () => {
    const today = new Date();
    const startOfWeek = new Date(today);
    startOfWeek.setDate(today.getDate() - today.getDay());
    startOfWeek.setHours(0, 0, 0, 0);
    const weekTasks = tasks.filter(t => new Date(t.createdAt) >= startOfWeek);
    return {
      total: weekTasks.length,
      completed: weekTasks.filter(t => t.completed).length,
      rate: getCompletionRate(weekTasks)
    };
  };

  const getSubjectStats = () => {
    const stats = {};
    SUBJECTS.forEach(subject => {
      const subjectTasks = tasks.filter(t => t.subject === subject);
      if (subjectTasks.length > 0) {
        stats[subject] = {
          total: subjectTasks.length,
          completed: subjectTasks.filter(t => t.completed).length,
          rate: getCompletionRate(subjectTasks)
        };
      }
    });
    return stats;
  };

  const renderTaskList = (taskList, title) => {
    if (taskList.length === 0) return null;
    return (
      <div className="mb-6">
        <h3 className="text-lg font-semibold mb-3 text-gray-700 flex items-center gap-2">
          <Target className="w-5 h-5" />
          {title}
          <span className="text-sm font-normal text-gray-500">
            ({taskList.filter(t => t.completed).length}/{taskList.length})
          </span>
        </h3>
        <div className="space-y-2">
          {taskList.map(task => (
            <div key={task.id} className={`p-4 rounded-lg border-2 transition-all ${
              task.completed ? 'bg-gray-50 border-gray-200 opacity-60' :
              task.priority === 'high' ? 'bg-red-50 border-red-300' :
              'bg-white border-gray-200 hover:border-blue-300'
            }`}>
              <div className="flex items-start gap-3">
                <button
                  onClick={() => setTasks(tasks.map(t => t.id === task.id ? { ...t, completed: !t.completed } : t))}
                  className={`mt-1 w-5 h-5 rounded border-2 flex items-center justify-center transition-all ${
                    task.completed ? 'bg-blue-500 border-blue-500' : 'border-gray-300 hover:border-blue-400'
                  }`}
                >
                  {task.completed && <Check className="w-4 h-4 text-white" />}
                </button>
                
                <div className="flex-1">
                  <p className={`font-medium ${task.completed ? 'line-through text-gray-500' : 'text-gray-800'}`}>
                    {task.name}
                    {task.priority === 'high' && !task.completed && <span className="ml-2 text-red-600 text-xs">🔥 優先</span>}
                  </p>
                  <div className="flex flex-wrap gap-2 mt-2">
                    <span className={`px-2 py-1 rounded text-xs font-medium ${SUBJECT_COLORS[task.subject]}`}>
                      {task.subject}
                    </span>
                    <span className="px-2 py-1 rounded text-xs font-medium bg-gray-100 text-gray-700">
                      {task.category}
                    </span>
                    {task.recurringId && (
                      <span className="px-2 py-1 rounded text-xs font-medium bg-blue-100 text-blue-700">
                        <Repeat className="w-3 h-3 inline mr-1" />繰り返し
                      </span>
                    )}
                    {task.weaknessId && (
                      <span className="px-2 py-1 rounded text-xs font-medium bg-orange-100 text-orange-700">
                        <Brain className="w-3 h-3 inline mr-1" />弱点克服
                      </span>
                    )}
                  </div>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => {
                      setNewTask({ ...task });
                      setEditingTask(task);
                      setShowAddTask(false);
                    }}
                    className="p-2 text-gray-400 hover:text-blue-500 transition-colors"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setTasks(tasks.filter(t => t.id !== task.id))}
                    className="p-2 text-gray-400 hover:text-red-500 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  const todayTasks = getTodayTasks();
  const completionRate = view === 'today' ? getCompletionRate(todayTasks) : getCompletionRate(tasks);
  const upcomingTests = getUpcomingTests();
  const weeklyStats = getWeeklyStats();
  const subjectStats = getSubjectStats();
  const tasksByType = {
    short: tasks.filter(t => ['今日', '今週'].includes(t.deadlineType)),
    monthly: tasks.filter(t => t.deadlineType === '今月'),
    continuous: tasks.filter(t => t.deadlineType === '継続'),
    project: tasks.filter(t => t.deadlineType === '中長期プロジェクト')
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 p-4">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-800 flex items-center gap-3">
                <Book className="w-8 h-8 text-blue-600" />
                受験タスク管理
              </h1>
              <p className="text-gray-600 mt-1">計画的に、着実に、合格へ</p>
            </div>
            <div className="text-right">
              <p className="text-sm text-gray-500">今日の達成率</p>
              <p className="text-3xl font-bold text-blue-600">{completionRate}%</p>
            </div>
          </div>

          {upcomingTests.length > 0 && upcomingTests[0].daysUntil <= 3 && (
            <div className="bg-red-50 border-2 border-red-200 rounded-lg p-4 mb-4">
              <div className="flex items-center gap-2 text-red-800">
                <AlertCircle className="w-5 h-5" />
                <span className="font-bold">
                  {upcomingTests[0].daysUntil === 0 ? '今日' : `あと${upcomingTests[0].daysUntil}日`}
                </span>
                <span>- {upcomingTests[0].name} ({upcomingTests[0].subject})</span>
              </div>
            </div>
          )}

          <div className="grid grid-cols-3 gap-2 mb-3">
            {['today', 'all', 'tests'].map(v => (
              <button key={v} onClick={() => setView(v)}
                className={`py-2 px-4 rounded-lg font-medium transition-all ${
                  view === v ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}>
                {v === 'today' ? '📅 今日' : v === 'all' ? '📋 全て' : '📝 テスト'}
              </button>
            ))}
          </div>
          <div className="grid grid-cols-3 gap-2">
            {['recurring', 'weakness', 'stats'].map(v => (
              <button key={v} onClick={() => setView(v)}
                className={`py-2 px-4 rounded-lg font-medium transition-all ${
                  view === v ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}>
                {v === 'recurring' ? '🔄 繰返し' : v === 'weakness' ? '🧠 弱点' : '📊 統計'}
              </button>
            ))}
          </div>
        </div>

        {(showAddTask || editingTask) && (
          <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
            <h2 className="text-xl font-bold mb-4 text-gray-800">
              {editingTask ? 'タスクを編集' : '新しいタスク'}
            </h2>
            <div className="space-y-4">
              <input type="text" placeholder="タスク名" value={newTask.name}
                onChange={(e) => setNewTask({ ...newTask, name: e.target.value })}
                className="w-full p-3 border-2 border-gray-200 rounded-lg focus:border-blue-400 focus:outline-none" />
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">カテゴリ</label>
                  <select value={newTask.category}
                    onChange={(e) => setNewTask({ ...newTask, category: e.target.value })}
                    className="w-full p-3 border-2 border-gray-200 rounded-lg focus:border-blue-400 focus:outline-none">
                    {CATEGORIES.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">期限</label>
                  <select value={newTask.deadlineType}
                    onChange={(e) => setNewTask({ ...newTask, deadlineType: e.target.value })}
                    className="w-full p-3 border-2 border-gray-200 rounded-lg focus:border-blue-400 focus:outline-none">
                    {DEADLINE_TYPES.map(type => <option key={type} value={type}>{type}</option>)}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">科目</label>
                <select value={newTask.subject}
                  onChange={(e) => setNewTask({ ...newTask, subject: e.target.value })}
                  className="w-full p-3 border-2 border-gray-200 rounded-lg focus:border-blue-400 focus:outline-none">
                  {SUBJECTS.map(subj => <option key={subj} value={subj}>{subj}</option>)}
                </select>
              </div>

              <div className="flex gap-3">
                <button onClick={editingTask ? updateTask : addTask}
                  className="flex-1 bg-blue-600 text-white py-3 rounded-lg font-medium hover:bg-blue-700 transition-colors">
                  {editingTask ? '更新' : '追加'}
                </button>
                <button onClick={() => { setShowAddTask(false); setEditingTask(null); }}
                  className="flex-1 bg-gray-200 text-gray-700 py-3 rounded-lg font-medium hover:bg-gray-300 transition-colors">
                  キャンセル
                </button>
              </div>
            </div>
          </div>
        )}

        {showAddTest && (
          <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
            <h2 className="text-xl font-bold mb-4 text-gray-800">新しいテスト</h2>
            <div className="space-y-4">
              <input type="text" placeholder="テスト名" value={newTest.name}
                onChange={(e) => setNewTest({ ...newTest, name: e.target.value })}
                className="w-full p-3 border-2 border-gray-200 rounded-lg focus:border-blue-400 focus:outline-none" />
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">科目</label>
                  <select value={newTest.subject}
                    onChange={(e) => setNewTest({ ...newTest, subject: e.target.value })}
                    className="w-full p-3 border-2 border-gray-200 rounded-lg focus:border-blue-400 focus:outline-none">
                    {SUBJECTS.map(subj => <option key={subj} value={subj}>{subj}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">テスト日</label>
                  <input type="date" value={newTest.testDate}
                    onChange={(e) => setNewTest({ ...newTest, testDate: e.target.value })}
                    className="w-full p-3 border-2 border-gray-200 rounded-lg focus:border-blue-400 focus:outline-none" />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  対策開始（{newTest.startDaysBefore}日前から）
                </label>
                <input type="range" min="3" max="14" value={newTest.startDaysBefore}
                  onChange={(e) => setNewTest({ ...newTest, startDaysBefore: parseInt(e.target.value) })}
                  className="w-full" />
              </div>

              <div className="bg-blue-50 p-4 rounded-lg">
                <p className="text-sm text-gray-700 mb-2">自動生成されるタスク:</p>
                <ul className="text-sm text-gray-600 space-y-1">
                  {TEST_TEMPLATES[newTest.subject].map((task, i) => <li key={i}>• {task}</li>)}
                </ul>
              </div>

              <div className="flex gap-3">
                <button onClick={addTest}
                  className="flex-1 bg-blue-600 text-white py-3 rounded-lg font-medium hover:bg-blue-700 transition-colors">
                  追加
                </button>
                <button onClick={() => setShowAddTest(false)}
                  className="flex-1 bg-gray-200 text-gray-700 py-3 rounded-lg font-medium hover:bg-gray-300 transition-colors">
                  キャンセル
                </button>
              </div>
            </div>
          </div>
        )}

        {showAddRecurring && (
          <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
            <h2 className="text-xl font-bold mb-4 text-gray-800">繰り返しタスク</h2>
            <div className="space-y-4">
              <input type="text" placeholder="タスク名" value={newRecurring.name}
                onChange={(e) => setNewRecurring({ ...newRecurring, name: e.target.value })}
                className="w-full p-3 border-2 border-gray-200 rounded-lg focus:border-blue-400 focus:outline-none" />
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">カテゴリ</label>
                  <select value={newRecurring.category}
                    onChange={(e) => setNewRecurring({ ...newRecurring, category: e.target.value })}
                    className="w-full p-3 border-2 border-gray-200 rounded-lg focus:border-blue-400 focus:outline-none">
                    {CATEGORIES.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">科目</label>
                  <select value={newRecurring.subject}
                    onChange={(e) => setNewRecurring({ ...newRecurring, subject: e.target.value })}
                    className="w-full p-3 border-2 border-gray-200 rounded-lg focus:border-blue-400 focus:outline-none">
                    {SUBJECTS.map(subj => <option key={subj} value={subj}>{subj}</option>)}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">繰り返し</label>
                  <select value={newRecurring.pattern}
                    onChange={(e) => setNewRecurring({ ...newRecurring, pattern: e.target.value })}
                    className="w-full p-3 border-2 border-gray-200 rounded-lg focus:border-blue-400 focus:outline-none">
                    {REPEAT_PATTERNS.map(p => <option key={p.value} value={p.value}>{p.label}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">時間（任意）</label>
                  <input type="time" value={newRecurring.time}
                    onChange={(e) => setNewRecurring({ ...newRecurring, time: e.target.value })}
                    className="w-full p-3 border-2 border-gray-200 rounded-lg focus:border-blue-400 focus:outline-none" />
                </div>
              </div>

              <div className="flex gap-3">
                <button onClick={addRecurring}
                  className="flex-1 bg-blue-600 text-white py-3 rounded-lg font-medium hover:bg-blue-700 transition-colors">
                  追加
                </button>
                <button onClick={() => setShowAddRecurring(false)}
                  className="flex-1 bg-gray-200 text-gray-700 py-3 rounded-lg font-medium hover:bg-gray-300 transition-colors">
                  キャンセル
                </button>
              </div>
            </div>
          </div>
        )}

        {showAddWeakness && (
          <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
            <h2 className="text-xl font-bold mb-4 text-gray-800">
              {editingWeakness ? '弱点を編集' : '新しい弱点'}
            </h2>
            <div className="space-y-4">
              <input type="text" placeholder="弱点分野（例：数Ⅲ 積分計算）" value={newWeakness.title}
                onChange={(e) => setNewWeakness({ ...newWeakness, title: e.target.value })}
                className="w-full p-3 border-2 border-gray-200 rounded-lg focus:border-blue-400 focus:outline-none" />
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">科目</label>
                <select value={newWeakness.subject}
                  onChange={(e) => setNewWeakness({ ...newWeakness, subject: e.target.value })}
                  className="w-full p-3 border-2 border-gray-200 rounded-lg focus:border-blue-400 focus:outline-none">
                  {SUBJECTS.map(subj => <option key={subj} value={subj}>{subj}</option>)}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">具体的な課題</label>
                <textarea placeholder="何が難しいか、どこでつまずいたか" value={newWeakness.description}
                  onChange={(e) => setNewWeakness({ ...newWeakness, description: e.target.value })}
                  className="w-full p-3 border-2 border-gray-200 rounded-lg focus:border-blue-400 focus:outline-none"
                  rows="3"></textarea>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">対策案（後から追記可能）</label>
                <textarea placeholder="どうやって克服するか" value={newWeakness.solution}
                  onChange={(e) => setNewWeakness({ ...newWeakness, solution: e.target.value })}
                  className="w-full p-3 border-2 border-gray-200 rounded-lg focus:border-blue-400 focus:outline-none"
                  rows="3"></textarea>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">状態</label>
                <select value={newWeakness.status}
                  onChange={(e) => setNewWeakness({ ...newWeakness, status: e.target.value })}
                  className="w-full p-3 border-2 border-gray-200 rounded-lg focus:border-blue-400 focus:outline-none">
                  {WEAKNESS_STATUSES.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
                </select>
              </div>

              <div className="flex gap-3">
                <button onClick={editingWeakness ? updateWeakness : addWeakness}
                  className="flex-1 bg-blue-600 text-white py-3 rounded-lg font-medium hover:bg-blue-700 transition-colors">
                  {editingWeakness ? '更新' : '追加'}
                </button>
                <button onClick={() => { setShowAddWeakness(false); setEditingWeakness(null); }}
                  className="flex-1 bg-gray-200 text-gray-700 py-3 rounded-lg font-medium hover:bg-gray-300 transition-colors">
                  キャンセル
                </button>
              </div>
            </div>
          </div>
        )}

        {!showAddTask && !editingTask && !showAddTest && !showAddRecurring && !showAddWeakness && (
          <div className="grid grid-cols-4 gap-3 mb-6">
            <button onClick={() => setShowAddTask(true)}
              className="bg-blue-600 text-white py-4 rounded-xl font-medium hover:bg-blue-700 transition-colors flex items-center justify-center gap-2 shadow-lg">
              <Plus className="w-5 h-5" />タスク
            </button>
            <button onClick={() => setShowAddTest(true)}
              className="bg-green-600 text-white py-4 rounded-xl font-medium hover:bg-green-700 transition-colors flex items-center justify-center gap-2 shadow-lg">
              <Calendar className="w-5 h-5" />テスト
            </button>
            <button onClick={() => setShowAddRecurring(true)}
              className="bg-purple-600 text-white py-4 rounded-xl font-medium hover:bg-purple-700 transition-colors flex items-center justify-center gap-2 shadow-lg">
              <Repeat className="w-5 h-5" />繰返し
            </button>
            <button onClick={() => setShowAddWeakness(true)}
              className="bg-orange-600 text-white py-4 rounded-xl font-medium hover:bg-orange-700 transition-colors flex items-center justify-center gap-2 shadow-lg">
              <Brain className="w-5 h-5" />弱点
            </button>
          </div>
        )}

        <div className="bg-white rounded-xl shadow-lg p-6">
          {view === 'today' && (
            todayTasks.length === 0 ? (
              <div className="text-center py-12">
                <Calendar className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500 text-lg">今日のタスクはありません</p>
                <p className="text-gray-400 text-sm mt-2">素晴らしい!または新しいタスクを追加しましょう</p>
              </div>
            ) : renderTaskList(todayTasks, '今日やること')
          )}

          {view === 'all' && (
            tasks.length === 0 ? (
              <div className="text-center py-12">
                <Book className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500 text-lg">タスクがありません</p>
                <p className="text-gray-400 text-sm mt-2">最初のタスクを追加してみましょう</p>
              </div>
            ) : (
              <>
                {renderTaskList(tasksByType.short, '📌 短期タスク（今日〜今週）')}
                {renderTaskList(tasksByType.monthly, '📅 今月のタスク')}
                {renderTaskList(tasksByType.continuous, '🔄 継続タスク')}
                {renderTaskList(tasksByType.project, '🎯 中長期プロジェクト')}
              </>
            )
          )}

          {view === 'tests' && (
            <>
              <h3 className="text-lg font-semibold mb-4 text-gray-700 flex items-center gap-2">
                <Calendar className="w-5 h-5" />登録済みテスト
              </h3>
              {tests.length === 0 ? (
                <div className="text-center py-12">
                  <Calendar className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-500 text-lg">テストが登録されていません</p>
                  <p className="text-gray-400 text-sm mt-2">テストを追加すると自動で対策タスクが生成されます</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {upcomingTests.map(test => (
                    <div key={test.id} className="p-4 border-2 border-gray-200 rounded-lg">
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <h4 className="font-bold text-gray-800">{test.name}</h4>
                          <div className="flex gap-2 mt-2">
                            <span className={`px-2 py-1 rounded text-xs font-medium ${SUBJECT_COLORS[test.subject]}`}>
                              {test.subject}
                            </span>
                            <span className={`px-2 py-1 rounded text-xs font-medium ${
                              test.daysUntil <= 3 ? 'bg-red-100 text-red-800' : 'bg-blue-100 text-blue-800'
                            }`}>
                              {test.daysUntil === 0 ? '今日' : `あと${test.daysUntil}日`}
                            </span>
                          </div>
                          <p className="text-sm text-gray-600 mt-2">
                            テスト日: {new Date(test.testDate).toLocaleDateString('ja-JP')}
                          </p>
                        </div>
                        <button onClick={() => setTests(tests.filter(t => t.id !== test.id))}
                          className="p-2 text-gray-400 hover:text-red-500 transition-colors">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}

          {view === 'recurring' && (
            <>
              <h3 className="text-lg font-semibold mb-4 text-gray-700 flex items-center gap-2">
                <Repeat className="w-5 h-5" />繰り返しタスク
              </h3>
              {recurringTasks.length === 0 ? (
                <div className="text-center py-12">
                  <Repeat className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-500 text-lg">繰り返しタスクがありません</p>
                  <p className="text-gray-400 text-sm mt-2">鉄緑会の授業などを登録すると自動で生成されます</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {recurringTasks.map(r => (
                    <div key={r.id} className="p-4 border-2 border-gray-200 rounded-lg">
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <h4 className="font-bold text-gray-800">
                            {r.name}{r.time && <span className="text-sm text-gray-600 ml-2">({r.time})</span>}
                          </h4>
                          <div className="flex gap-2 mt-2">
                            <span className={`px-2 py-1 rounded text-xs font-medium ${SUBJECT_COLORS[r.subject]}`}>
                              {r.subject}
                            </span>
                            <span className="px-2 py-1 rounded text-xs font-medium bg-gray-100 text-gray-700">
                              {r.category}
                            </span>
                            <span className="px-2 py-1 rounded text-xs font-medium bg-purple-100 text-purple-700">
                              {REPEAT_PATTERNS.find(p => p.value === r.pattern)?.label}
                            </span>
                          </div>
                        </div>
                        <button onClick={() => setRecurringTasks(recurringTasks.filter(rt => rt.id !== r.id))}
                          className="p-2 text-gray-400 hover:text-red-500 transition-colors">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}

          {view === 'weakness' && (
            <>
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-semibold text-gray-700 flex items-center gap-2">
                  <Brain className="w-5 h-5" />弱点管理
                </h3>
              </div>
              {weaknesses.length === 0 ? (
                <div className="text-center py-12">
                  <Brain className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-500 text-lg">弱点が登録されていません</p>
                  <p className="text-gray-400 text-sm mt-2">苦手分野を登録して計画的に克服しましょう</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {Object.entries(SUBJECTS.reduce((acc, subject) => {
                    const subjectWeaknesses = weaknesses.filter(w => w.subject === subject);
                    if (subjectWeaknesses.length > 0) acc[subject] = subjectWeaknesses;
                    return acc;
                  }, {})).map(([subject, subjectWeaknesses]) => (
                    <div key={subject}>
                      <h4 className="font-semibold text-gray-700 mb-2 flex items-center gap-2">
                        <span className={`px-3 py-1 rounded text-sm font-medium ${SUBJECT_COLORS[subject]}`}>
                          {subject}
                        </span>
                        <span className="text-sm text-gray-500">({subjectWeaknesses.length}件)</span>
                      </h4>
                      <div className="space-y-2">
                        {subjectWeaknesses.map(w => (
                          <div key={w.id} className="p-4 border-2 border-gray-200 rounded-lg hover:border-blue-300 transition-all">
                            <div className="flex justify-between items-start mb-2">
                              <div className="flex-1">
                                <div className="flex items-center gap-2">
                                  <h5 className="font-bold text-gray-800">{w.title}</h5>
                                  <span className={`px-2 py-1 rounded text-xs font-medium ${
                                    WEAKNESS_STATUSES.find(s => s.value === w.status)?.color
                                  }`}>
                                    {WEAKNESS_STATUSES.find(s => s.value === w.status)?.label}
                                  </span>
                                </div>
                                {w.description && (
                                  <p className="text-sm text-gray-600 mt-2">{w.description}</p>
                                )}
                                {w.solution && (
                                  <div className="mt-2 bg-blue-50 p-3 rounded">
                                    <p className="text-xs font-semibold text-blue-800 mb-1">対策案</p>
                                    <p className="text-sm text-blue-900">{w.solution}</p>
                                  </div>
                                )}
                                <p className="text-xs text-gray-400 mt-2">
                                  登録日: {new Date(w.createdAt).toLocaleDateString('ja-JP')}
                                  {getDaysSinceCreated(w.createdAt) > 7 && w.status === 'unaddressed' && (
                                    <span className="ml-2 text-orange-600">⚠️ {getDaysSinceCreated(w.createdAt)}日経過</span>
                                  )}
                                </p>
                              </div>
                              <div className="flex gap-2 ml-4">
                                {w.status !== 'in_progress' && w.status !== 'completed' && w.solution && (
                                  <button onClick={() => convertWeaknessToTask(w)}
                                    className="p-2 text-blue-600 hover:bg-blue-50 rounded transition-colors"
                                    title="タスクに変換">
                                    <ArrowRight className="w-4 h-4" />
                                  </button>
                                )}
                                <button onClick={() => {
                                  setNewWeakness({ ...w });
                                  setEditingWeakness(w);
                                  setShowAddWeakness(true);
                                }}
                                  className="p-2 text-gray-400 hover:text-blue-500 transition-colors">
                                  <Edit2 className="w-4 h-4" />
                                </button>
                                <button onClick={() => setWeaknesses(weaknesses.filter(wk => wk.id !== w.id))}
                                  className="p-2 text-gray-400 hover:text-red-500 transition-colors">
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}

          {view === 'stats' && (
            <>
              <h3 className="text-lg font-semibold mb-4 text-gray-700 flex items-center gap-2">
                <BarChart3 className="w-5 h-5" />進捗統計
              </h3>
              <div className="space-y-6">
                <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-6 rounded-lg">
                  <h4 className="font-bold text-gray-800 mb-3">今週の進捗</h4>
                  <div className="grid grid-cols-3 gap-4">
                    <div className="text-center">
                      <p className="text-3xl font-bold text-blue-600">{weeklyStats.total}</p>
                      <p className="text-sm text-gray-600 mt-1">総タスク数</p>
                    </div>
                    <div className="text-center">
                      <p className="text-3xl font-bold text-green-600">{weeklyStats.completed}</p>
                      <p className="text-sm text-gray-600 mt-1">完了</p>
                    </div>
                    <div className="text-center">
                      <p className="text-3xl font-bold text-purple-600">{weeklyStats.rate}%</p>
                      <p className="text-sm text-gray-600 mt-1">達成率</p>
                    </div>
                  </div>
                </div>

                <div>
                  <h4 className="font-bold text-gray-800 mb-3">科目別進捗</h4>
                  <div className="space-y-3">
                    {Object.entries(subjectStats).map(([subject, stats]) => (
                      <div key={subject} className="border-2 border-gray-200 rounded-lg p-4">
                        <div className="flex justify-between items-center mb-2">
                          <span className={`px-3 py-1 rounded text-sm font-medium ${SUBJECT_COLORS[subject]}`}>
                            {subject}
                          </span>
                          <span className="text-sm text-gray-600">
                            {stats.completed}/{stats.total} ({stats.rate}%)
                          </span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div className="bg-blue-600 h-2 rounded-full transition-all"
                            style={{ width: `${stats.rate}%` }}></div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-yellow-50 p-6 rounded-lg">
                  <h4 className="font-bold text-gray-800 mb-3 flex items-center gap-2">
                    <TrendingUp className="w-5 h-5" />学習のヒント
                  </h4>
                  <ul className="space-y-2 text-sm text-gray-700">
                    <li>• 毎日少しずつ継続することが大切です</li>
                    <li>• 弱点を早めに対策することで効率的に成績向上できます</li>
                    <li>• テスト前は計画的に復習しましょう</li>
                    <li>• 達成率70%以上を目標に頑張りましょう!</li>
                  </ul>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}