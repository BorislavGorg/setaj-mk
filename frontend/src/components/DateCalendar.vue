<template>
  <div class="cal">
    <!-- Header — навигација месеци -->
    <div class="cal-header">
      <button type="button" class="cal-nav" @click="prevMonth" :disabled="!canGoPrev" title="Претходен месец">‹</button>
      <div class="cal-title">
        <span class="cal-month">{{ monthName }}</span>
        <span class="cal-year">{{ viewYear }}</span>
      </div>
      <button type="button" class="cal-nav" @click="nextMonth" title="Следен месец">›</button>
    </div>

    <!-- Денови во неделата -->
    <div class="cal-weekdays">
      <span v-for="d in weekdays" :key="d">{{ d }}</span>
    </div>

    <!-- Денови -->
    <div class="cal-days">
      <button
        v-for="(cell, i) in cells"
        :key="i"
        type="button"
        class="cal-day"
        :class="cellClass(cell)"
        :disabled="cell.disabled || cell.empty"
        @click="selectDate(cell)"
        :title="cell.empty ? '' : (cell.isPast ? 'Минат датум — не може да се резервира' : formatTitle(cell))"
      >
        <span v-if="!cell.empty">{{ cell.day }}</span>
      </button>
    </div>

    <!-- Легенда -->
    <div class="cal-legend">
      <span class="lg-dot today"></span> Денес
      <span class="lg-dot avail"></span> Достапно
      <span class="lg-dot past"></span> Минато
      <span class="lg-dot sel"></span> Избрано
    </div>

    <!-- Summary за range mode -->
    <div v-if="mode === 'range' && rangeStart" class="cal-range-summary">
      <div v-if="!rangeEnd" class="rs-hint">
        📅 Од: <strong>{{ formatDate(rangeStart) }}</strong>
        <span class="rs-tip">→ избери краен датум</span>
      </div>
      <div v-else class="rs-final">
        <div>📅 <strong>{{ formatDate(rangeStart) }}</strong> → <strong>{{ formatDate(rangeEnd) }}</strong></div>
        <div class="rs-nights">🌙 {{ nightsCount }} {{ nightsCount === 1 ? 'ноќ' : 'ноќи' }}</div>
      </div>
    </div>
  </div>
</template>

<script>
const MONTHS_MK = [
  'Јануари', 'Февруари', 'Март', 'Април', 'Мај', 'Јуни',
  'Јули', 'Август', 'Септември', 'Октомври', 'Ноември', 'Декември'
]
const WEEKDAYS_MK = ['По', 'Вт', 'Ср', 'Че', 'Пе', 'Са', 'Не']

// ISO 'YYYY-MM-DD'
function isoOf(date) {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

function startOfDay(d) {
  const x = new Date(d)
  x.setHours(0, 0, 0, 0)
  return x
}

export default {
  name: 'DateCalendar',
  props: {
    // 'single' = еден датум | 'range' = од-до
    mode: { type: String, default: 'single' },
    // За single mode (v-model)
    modelValue: { type: String, default: '' },
    // За range mode
    start: { type: String, default: '' },
    end: { type: String, default: '' }
  },
  emits: ['update:modelValue', 'update:start', 'update:end'],
  data() {
    const today = startOfDay(new Date())
    // Иницијална страница — месецот на selected, или денешен
    const init = this.modelValue || this.start || isoOf(today)
    const initDate = new Date(init)
    return {
      today,
      viewYear: initDate.getFullYear(),
      viewMonth: initDate.getMonth(),  // 0-11
      weekdays: WEEKDAYS_MK
    }
  },
  computed: {
    monthName() {
      return MONTHS_MK[this.viewMonth]
    },
    // Range state се темели на props
    rangeStart() {
      return this.start
    },
    rangeEnd() {
      return this.end
    },
    nightsCount() {
      if (!this.start || !this.end) return 0
      const d1 = new Date(this.start)
      const d2 = new Date(this.end)
      return Math.max(0, Math.round((d2 - d1) / (1000 * 60 * 60 * 24)))
    },
    canGoPrev() {
      // Не дозволи да одиш во месеци пред тековниот (сите минати = disabled)
      const todayMonth = this.today.getMonth()
      const todayYear = this.today.getFullYear()
      if (this.viewYear < todayYear) return false
      if (this.viewYear === todayYear && this.viewMonth <= todayMonth) return false
      return true
    },
    cells() {
      const cells = []
      const firstOfMonth = new Date(this.viewYear, this.viewMonth, 1)
      const lastOfMonth = new Date(this.viewYear, this.viewMonth + 1, 0)
      const daysInMonth = lastOfMonth.getDate()
      // getDay(): 0=Sun, 1=Mon... — кај нас неделата почнува од понеделник
      const firstDayWeekday = (firstOfMonth.getDay() + 6) % 7  // 0=Mon, 6=Sun

      // Празни ќелии на почеток
      for (let i = 0; i < firstDayWeekday; i++) {
        cells.push({ empty: true })
      }
      // Деновите
      for (let d = 1; d <= daysInMonth; d++) {
        const date = new Date(this.viewYear, this.viewMonth, d)
        const iso = isoOf(date)
        const isPast = date < this.today
        const isToday = isoOf(this.today) === iso
        cells.push({
          empty: false,
          day: d,
          iso,
          date,
          isPast,
          isToday,
          disabled: isPast
        })
      }
      return cells
    }
  },
  methods: {
    prevMonth() {
      if (!this.canGoPrev) return
      if (this.viewMonth === 0) {
        this.viewMonth = 11
        this.viewYear--
      } else {
        this.viewMonth--
      }
    },
    nextMonth() {
      if (this.viewMonth === 11) {
        this.viewMonth = 0
        this.viewYear++
      } else {
        this.viewMonth++
      }
    },
    selectDate(cell) {
      if (cell.empty || cell.disabled) return

      if (this.mode === 'single') {
        this.$emit('update:modelValue', cell.iso)
        return
      }

      // RANGE логика
      if (!this.start || (this.start && this.end)) {
        // Прв клик ИЛИ започни нов range
        this.$emit('update:start', cell.iso)
        this.$emit('update:end', '')
        return
      }

      // Имаме start, нема end
      if (cell.iso === this.start) {
        // Истиот датум → ресет
        this.$emit('update:start', '')
        this.$emit('update:end', '')
        return
      }

      if (cell.iso < this.start) {
        // Избран датум пред start → го прави нов start
        this.$emit('update:start', cell.iso)
        this.$emit('update:end', '')
        return
      }

      // Валиден end
      this.$emit('update:end', cell.iso)
    },
    cellClass(cell) {
      if (cell.empty) return 'is-empty'
      const cls = []
      if (cell.isPast) cls.push('is-past')
      else cls.push('is-avail')
      if (cell.isToday) cls.push('is-today')

      // Selection
      if (this.mode === 'single' && this.modelValue === cell.iso) {
        cls.push('is-selected')
      }
      if (this.mode === 'range') {
        if (cell.iso === this.start) cls.push('is-range-start')
        if (cell.iso === this.end) cls.push('is-range-end')
        if (this.start && this.end && cell.iso > this.start && cell.iso < this.end) {
          cls.push('is-range-mid')
        }
      }
      return cls
    },
    formatDate(iso) {
      if (!iso) return ''
      const d = new Date(iso)
      return `${d.getDate()} ${MONTHS_MK[d.getMonth()]} ${d.getFullYear()}`
    },
    formatTitle(cell) {
      if (cell.isToday) return 'Денес — достапно'
      return `${cell.day} ${MONTHS_MK[this.viewMonth]} — достапно`
    }
  }
}
</script>

<style scoped>
.cal {
  background: var(--c-card);
  border: 1px solid var(--c-border);
  border-radius: 14px;
  padding: 1rem 1.1rem 1.1rem;
  box-shadow: var(--shadow-sm);
  user-select: none;
}

/* Header */
.cal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 0.9rem;
}
.cal-nav {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  border: 1.5px solid var(--c-border);
  background: var(--c-card);
  color: var(--c-primary);
  font-size: 1.2rem;
  font-weight: 700;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  line-height: 1;
  transition: all 0.15s;
  font-family: inherit;
}
.cal-nav:hover:not(:disabled) {
  background: var(--c-primary);
  color: white;
  border-color: var(--c-primary);
}
.cal-nav:disabled {
  opacity: 0.3;
  cursor: not-allowed;
}
.cal-title {
  text-align: center;
  font-family: 'Georgia', serif;
}
.cal-month {
  font-size: 1.05rem;
  font-weight: 700;
  color: var(--c-primary);
  margin-right: 0.4rem;
}
.cal-year {
  font-size: 0.95rem;
  color: var(--c-text-muted);
}

/* Денови во неделата */
.cal-weekdays {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 4px;
  margin-bottom: 0.4rem;
}
.cal-weekdays span {
  text-align: center;
  font-size: 0.72rem;
  font-weight: 700;
  color: var(--c-text-muted);
  letter-spacing: 0.5px;
  padding: 4px 0;
}

/* Дни */
.cal-days {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 4px;
}
.cal-day {
  aspect-ratio: 1;
  border: none;
  border-radius: 8px;
  background: transparent;
  font-size: 0.85rem;
  font-weight: 600;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.12s;
  font-family: inherit;
  position: relative;
  min-height: 36px;
}
.cal-day.is-empty {
  visibility: hidden;
  cursor: default;
}

/* Past — црвена/розова */
.cal-day.is-past {
  background: #fee2e2;
  color: #b91c1c;
  cursor: not-allowed;
}
.cal-day.is-past:hover {
  background: #fee2e2;  /* нема hover ефект */
}

/* Available — светло зелена */
.cal-day.is-avail {
  background: #d1fae5;
  color: #065f46;
}
.cal-day.is-avail:hover {
  background: #6ee7b7;
  color: #064e3b;
  transform: scale(1.08);
}

/* Today — посебна обвивка */
.cal-day.is-today {
  outline: 2px solid var(--c-accent);
  outline-offset: -2px;
  font-weight: 800;
}

/* Selected (single) */
.cal-day.is-selected {
  background: var(--c-primary) !important;
  color: white !important;
  font-weight: 800;
  box-shadow: 0 3px 10px rgba(44,95,124,0.4);
  transform: scale(1.08);
}

/* Range — start, end, mid */
.cal-day.is-range-start,
.cal-day.is-range-end {
  background: var(--c-primary) !important;
  color: white !important;
  font-weight: 800;
  box-shadow: 0 3px 10px rgba(44,95,124,0.4);
}
.cal-day.is-range-mid {
  background: rgba(44,95,124,0.18) !important;
  color: var(--c-primary-dark) !important;
  border-radius: 4px;
}

/* Легенда */
.cal-legend {
  margin-top: 0.9rem;
  padding-top: 0.7rem;
  border-top: 1px solid var(--c-border);
  display: flex;
  flex-wrap: wrap;
  gap: 0.9rem;
  font-size: 0.72rem;
  color: var(--c-text-muted);
  align-items: center;
  justify-content: center;
}
.lg-dot {
  display: inline-block;
  width: 12px; height: 12px;
  border-radius: 4px;
  vertical-align: middle;
  margin-right: 3px;
}
.lg-dot.today { background: white; border: 2px solid var(--c-accent); }
.lg-dot.avail { background: #d1fae5; }
.lg-dot.past { background: #fee2e2; }
.lg-dot.sel { background: var(--c-primary); }

/* Range summary */
.cal-range-summary {
  margin-top: 0.8rem;
  padding: 0.7rem 0.9rem;
  background: linear-gradient(135deg, #e8f5f3, #d1faf5);
  border: 1px solid var(--c-accent);
  border-radius: 10px;
  font-size: 0.88rem;
  color: var(--c-primary-dark);
}
.rs-hint {
  display: flex;
  align-items: baseline;
  gap: 0.5rem;
  flex-wrap: wrap;
}
.rs-tip {
  color: var(--c-text-muted);
  font-size: 0.78rem;
  font-style: italic;
}
.rs-final {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.5rem;
}
.rs-nights {
  background: var(--c-accent);
  color: white;
  padding: 0.25rem 0.7rem;
  border-radius: 12px;
  font-size: 0.8rem;
  font-weight: 700;
}
</style>
