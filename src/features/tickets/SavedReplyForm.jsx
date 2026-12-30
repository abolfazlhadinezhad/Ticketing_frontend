import Button from '../../components/ui/Button.jsx'
import { cardClass, fieldClass } from '../../components/ui/styles.js'

export default function SavedReplyForm({ draft, setDraft, busy, onSave }) {
  function changeField(event) {
    const { name, value } = event.target
    setDraft({ ...draft, [name]: value })
  }

  function submit(event) {
    event.preventDefault()
    const { id, title, category, body } = draft
    onSave(id, { title, category, body })
  }

  return (
    <form
      className={cardClass + ' space-y-3'}
      onSubmit={submit}
    >
      <label className="block text-sm font-bold">
        عنوان
        <input
          name="title"
          className={fieldClass}
          value={draft.title}
          required
          maxLength={150}
          onChange={changeField}
        />
      </label>
      <label className="block text-sm font-bold">
        دسته
        <input
          name="category"
          className={fieldClass}
          value={draft.category}
          maxLength={80}
          onChange={changeField}
        />
      </label>
      <label className="block text-sm font-bold">
        متن پاسخ آماده
        <textarea
          name="body"
          className={fieldClass}
          value={draft.body}
          required
          maxLength={10000}
          rows={5}
          onChange={changeField}
        />
      </label>
      <div className="flex gap-2">
        <Button
          type="submit"
          busy={busy}
        >
          ذخیرهٔ پاسخ
        </Button>
        <button
          type="button"
          className="px-3 underline"
          onClick={() => setDraft(null)}
        >
          انصراف
        </button>
      </div>
    </form>
  )
}
