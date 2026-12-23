// أول استخدام: المستخدم يختار شغله، ونقترح له الأدوات التي يبدأ بها (انظر components/Starter.jsx).
// أول أداة في كل قائمة هي التي تُفتح بعد الإضافة
export const JOBS = [
  { id: 'shop', label: 'عندي محل أو متجر', hint: 'مصروفات ودفعات ورخص', tools: ['tasks', 'expenses', 'dues', 'renewals', 'lists'] },
  { id: 'solo', label: 'أعمل لحسابي', hint: 'عملاء ومشاريع ودفعات', tools: ['tasks', 'projects', 'contacts', 'dues', 'expenses'] },
  { id: 'employee', label: 'موظف', hint: 'مهام ومواعيد واجتماعات', tools: ['tasks', 'appointments', 'meetings', 'notes', 'wins'] },
  { id: 'team', label: 'أدير فريقاً', hint: 'مشاريع واجتماعات ومتابعة', tools: ['tasks', 'projects', 'meetings', 'waiting', 'appointments'] },
]
