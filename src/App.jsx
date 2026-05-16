import { useReducer } from 'react'
import { calcSemesterGPA } from './hooks/useGPA'
import './App.css'

function calcCumulativeGPA(semesters, priorGPA, priorCredits) {
  let totalQP = priorGPA * priorCredits
  let totalCR = priorCredits
  semesters.forEach(sem => {
    sem.courses.forEach(c => {
      if (c.grade !== null) {
        if (c.isPF && c.grade === 'F') { totalQP += 0; totalCR += c.credits }
        else if (!c.isPF) {
          const pts = {'A+':4,'A':4,'A-':3.7,'B+':3.3,'B':3,'B-':2.7,'C+':2.3,'C':2,'C-':1.7,'D+':1.3,'D':1,'D-':0.7,'F':0}
          totalQP += pts[c.grade] * c.credits
          totalCR += c.credits
        }
      }
    })
  })
  return totalCR > 0 ? totalQP / totalCR : null
}

const initialState = {
  priorGPA: '',
  priorCredits: '',
  semesters: [{ id: 'sem-1', name: 'Semester 1', courses: [] }]
}

function reducer(state, action) {
  switch (action.type) {
    case 'UPDATE_PRIOR':
      return { ...state, [action.field]: action.value }
    case 'ADD_SEMESTER':
      return { ...state, semesters: [...state.semesters, {
        id: crypto.randomUUID(),
        name: `Semester ${state.semesters.length + 1}`,
        courses: []
      }]}
    case 'ADD_COURSE':
      return { ...state, semesters: state.semesters.map(sem =>
        sem.id === action.semId
          ? { ...sem, courses: [...sem.courses, { id: crypto.randomUUID(), name: '', credits: 3, grade: null, isPF: false }]}
          : sem
      )}
    case 'UPDATE_COURSE':
      return { ...state, semesters: state.semesters.map(sem =>
        sem.id === action.semId
          ? { ...sem, courses: sem.courses.map(c =>
              c.id === action.courseId ? { ...c, [action.field]: action.value } : c
            )}
          : sem
      )}
    case 'DELETE_COURSE':
      return { ...state, semesters: state.semesters.map(sem =>
        sem.id === action.semId
          ? { ...sem, courses: sem.courses.filter(c => c.id !== action.courseId) }
          : sem
      )}
    case 'DELETE_SEMESTER':
      return { ...state, semesters: state.semesters.filter(sem => sem.id !== action.semId) }
    default:
      return state
  }
}

export default function App() {
  const [state, dispatch] = useReducer(reducer, initialState)
  const priorGPA = parseFloat(state.priorGPA) || 0
  const priorCredits = parseFloat(state.priorCredits) || 0
  const cumGPA = calcCumulativeGPA(state.semesters, priorGPA, priorCredits)

  return (
    <div>
      <h1>GPA Calculator</h1>

      <div className="prior-section">
        <div className="prior-label">Prior GPA (before these semesters)</div>
        <div className="prior-inputs">
          <div className="prior-field">
            <label>Cumulative GPA</label>
            <input
              type="number"
              step="0.01"
              min="0"
              max="4"
              placeholder="e.g. 2.78"
              value={state.priorGPA}
              onChange={e => dispatch({ type: 'UPDATE_PRIOR', field: 'priorGPA', value: e.target.value })}
            />
          </div>
          <div className="prior-field">
            <label>Credits Completed</label>
            <input
              type="number"
              placeholder="e.g. 15"
              value={state.priorCredits}
              onChange={e => dispatch({ type: 'UPDATE_PRIOR', field: 'priorCredits', value: e.target.value })}
            />
          </div>
        </div>
      </div>

      <div className="gpa-summary">
        <div className="gpa-card">
          <div className="gpa-card-label">Cumulative GPA</div>
          <div className="gpa-card-number">{cumGPA ? cumGPA.toFixed(3) : '—'}</div>
        </div>
        <div className="gpa-card">
          <div className="gpa-card-label">Total Semesters</div>
          <div className="gpa-card-number">{state.semesters.length}</div>
        </div>
      </div>

      {state.semesters.map(sem => {
        const result = calcSemesterGPA(sem.courses)
        return (
          <div className="semester" key={sem.id}>
            <div className="semester-header">
              <span className="semester-name">{sem.name}</span>
              <span className="semester-gpa">GPA: {result ? result.gpa.toFixed(2) : '—'}</span>
            </div>

            <div className="course-header">
              <span>Course</span>
              <span>Credits</span>
              <span>Grade</span>
              <span>P/F</span>
              <span></span>
            </div>

            {sem.courses.map(c => (
              <div className="course-row" key={c.id}>
                <input
                  placeholder="Course name"
                  value={c.name}
                  onChange={e => dispatch({ type: 'UPDATE_COURSE', semId: sem.id, courseId: c.id, field: 'name', value: e.target.value })}
                />
                <input
                  type="number"
                  value={c.credits}
                  onChange={e => dispatch({ type: 'UPDATE_COURSE', semId: sem.id, courseId: c.id, field: 'credits', value: Number(e.target.value) })}
                />
                {c.isPF ? (
                  <select
                    value={c.grade || ''}
                    onChange={e => dispatch({ type: 'UPDATE_COURSE', semId: sem.id, courseId: c.id, field: 'grade', value: e.target.value || null })}
                  >
                    <option value=''>— —</option>
                    <option value='P'>Pass</option>
                    <option value='F'>Fail</option>
                  </select>
                ) : (
                  <select
                    value={c.grade || ''}
                    onChange={e => dispatch({ type: 'UPDATE_COURSE', semId: sem.id, courseId: c.id, field: 'grade', value: e.target.value || null })}
                  >
                    <option value=''>— Grade —</option>
                    {['A+','A','A-','B+','B','B-','C+','C','C-','D+','D','D-','F'].map(g => (
                      <option key={g}>{g}</option>
                    ))}
                  </select>
                )}
                <input
                  type="checkbox"
                  className="pf-checkbox"
                  checked={c.isPF}
                  onChange={e => {
                    dispatch({ type: 'UPDATE_COURSE', semId: sem.id, courseId: c.id, field: 'isPF', value: e.target.checked })
                    dispatch({ type: 'UPDATE_COURSE', semId: sem.id, courseId: c.id, field: 'grade', value: null })
                  }}
                />
                <button className="btn-delete" onClick={() => dispatch({ type: 'DELETE_COURSE', semId: sem.id, courseId: c.id })}>✕</button>
              </div>
            ))}

            <div className="semester-actions">
              <button className="btn" onClick={() => dispatch({ type: 'ADD_COURSE', semId: sem.id })}>+ Add Course</button>
              <button className="btn" onClick={() => dispatch({ type: 'DELETE_SEMESTER', semId: sem.id })}>Delete Semester</button>
            </div>
          </div>
        )
      })}

      <button className="btn add-semester" onClick={() => dispatch({ type: 'ADD_SEMESTER' })}>+ Add Semester</button>
    </div>
  )
}