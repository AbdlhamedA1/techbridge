import type { Locale } from "./locales";

/**
 * Message dictionaries. Keys are the backend's `messageLocaleKey` values, so a
 * failure renders in the user's language without the server knowing which
 * languages exist. A key the client does not know yet still renders something
 * readable (see `translate`), which keeps a new backend error from blanking a
 * screen.
 */
export type MessageTable = Record<string, string>;

export const en: MessageTable = {
  "errors.http.badRequest": "That request was not valid.",
  "errors.http.notFound": "We could not find that.",
  "errors.http.conflict": "That action clashes with the current state. Refresh and try again.",
  "errors.http.unexpected": "Something went wrong. Try again.",
  "errors.auth.unauthorized": "Your session has ended. Sign in again.",
  "errors.auth.forbidden": "You do not have access to this.",
  "errors.auth.invalidCredentials": "That email or password is not right.",
  "errors.auth.emailNotVerified": "Verify your email before signing in.",
  "errors.auth.accountSuspended": "This account is suspended. Contact support.",
  "errors.auth.staffPendingApproval": "Your staff account is still waiting for admin approval.",
  "errors.auth.lockedOut": "Too many attempts. Try again in {minutes} minutes.",
  "errors.auth.tokenExpired": "That link has expired. Request a new one.",
  "errors.validation.failed": "Check the highlighted fields and try again.",
  "errors.upload.cvRequired": "A CV file (PDF or DOCX, max 5 MB) is required.",
  "errors.rateLimit.exceeded": "Too many requests. Wait a moment and try again.",
  "errors.service.unavailable": "The service is unavailable right now. Try again shortly.",
  "errors.payments.failed": "The payment did not go through.",
  "errors.monitor.bookingConflict": "That slot was just taken. Pick another time.",
  "errors.admin.reasonRequired": "A reason is required for this action.",
  "common.loading": "Loading",
  "common.retry": "Try again",
  "common.signOut": "Sign out",
  "common.cancel": "Cancel",
  "common.save": "Save",
  "common.demoData": "Demo data",
  "chat.send": "Send",
  "chat.sending": "Sending…",
  "chat.placeholder": "Ask about your sprint, your reviews or the programme",
  "chat.hint": "Enter sends. Shift and Enter starts a new line.",
  "chat.newConversation": "New conversation",
  "chat.history": "Conversations",
  "chat.historyEmpty": "No conversations yet",
  "chat.emptyTitle": "Ask the assistant",
  "chat.emptyBody":
    "It answers from your board, your reviews and the programme handbook, and shows where the answer came from.",
  "chat.suggestions": "Start with one of these",
  "chat.typing": "The assistant is typing",
  "chat.you": "You",
  "chat.sources": "Sources",
  "chat.notSent": "Not sent",
  "chat.errorReply":
    "The assistant did not answer. Your message is still here, so nothing is lost.",
  "chat.errorLoad": "We could not load this conversation.",
  "chat.retry": "Try again",
};

export const ar: MessageTable = {
  "errors.http.badRequest": "هذا الطلب غير صالح.",
  "errors.http.notFound": "لم نعثر على هذا.",
  "errors.http.conflict": "هذا الإجراء يتعارض مع الحالة الحالية. حدّث الصفحة وحاول مرة أخرى.",
  "errors.http.unexpected": "حدث خطأ ما. حاول مرة أخرى.",
  "errors.auth.unauthorized": "انتهت جلستك. سجّل الدخول مرة أخرى.",
  "errors.auth.forbidden": "ليس لديك صلاحية لهذا.",
  "errors.auth.invalidCredentials": "البريد الإلكتروني أو كلمة المرور غير صحيحة.",
  "errors.auth.emailNotVerified": "أكّد بريدك الإلكتروني قبل تسجيل الدخول.",
  "errors.auth.accountSuspended": "هذا الحساب موقوف. تواصل مع الدعم.",
  "errors.auth.staffPendingApproval": "حسابك كموظف ما زال في انتظار موافقة الإدارة.",
  "errors.auth.lockedOut": "محاولات كثيرة. حاول مرة أخرى بعد {minutes} دقيقة.",
  "errors.auth.tokenExpired": "انتهت صلاحية هذا الرابط. اطلب رابطًا جديدًا.",
  "errors.validation.failed": "راجع الحقول المحددة وحاول مرة أخرى.",
  "errors.upload.cvRequired": "ملف السيرة الذاتية مطلوب (PDF أو DOCX، بحد أقصى 5 ميجابايت).",
  "errors.rateLimit.exceeded": "طلبات كثيرة جدًا. انتظر قليلًا ثم حاول مرة أخرى.",
  "errors.service.unavailable": "الخدمة غير متاحة الآن. حاول بعد قليل.",
  "errors.payments.failed": "لم تكتمل عملية الدفع.",
  "errors.monitor.bookingConflict": "تم حجز هذا الموعد للتو. اختر وقتًا آخر.",
  "errors.admin.reasonRequired": "السبب مطلوب لهذا الإجراء.",
  "common.loading": "جارٍ التحميل",
  "common.retry": "حاول مرة أخرى",
  "common.signOut": "تسجيل الخروج",
  "common.cancel": "إلغاء",
  "common.save": "حفظ",
  "common.demoData": "بيانات تجريبية",
  "chat.send": "إرسال",
  "chat.sending": "جارٍ الإرسال…",
  "chat.placeholder": "اسأل عن السبرنت أو المراجعات أو البرنامج",
  "chat.hint": "Enter يرسل. Shift و Enter يبدأ سطرًا جديدًا.",
  "chat.newConversation": "محادثة جديدة",
  "chat.history": "المحادثات",
  "chat.historyEmpty": "لا توجد محادثات بعد",
  "chat.emptyTitle": "اسأل المساعد",
  "chat.emptyBody": "يجيب من لوحة مهامك ومراجعاتك ودليل البرنامج، ويوضّح من أين جاء الجواب.",
  "chat.suggestions": "ابدأ بواحد من هؤلاء",
  "chat.typing": "المساعد يكتب",
  "chat.you": "أنت",
  "chat.sources": "المصادر",
  "chat.notSent": "لم يُرسل",
  "chat.errorReply": "لم يجب المساعد. رسالتك ما زالت هنا، لم يضع شيء.",
  "chat.errorLoad": "لم نتمكن من تحميل هذه المحادثة.",
  "chat.retry": "حاول مرة أخرى",
};

export const MESSAGES: Record<Locale, MessageTable> = { en, ar };
