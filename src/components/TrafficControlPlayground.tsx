import { useReducer } from 'react';

const QUOTA = 4;
const PERMITS = 2;

interface SimState {
  used: number;
  active: number;
  seconds: number;
  statusCode: number;
  response: string;
}

const initialState: SimState = {
  used: 0,
  active: 0,
  seconds: 0,
  statusCode: 200,
  response: 'Ready · Policy allows 4 requests / 10s window and 2 concurrent permits.',
};

type Action = 'send' | 'finish' | 'advance' | 'reset';

function reducer(state: SimState, action: Action): SimState {
  if (action === 'reset') return initialState;
  if (action === 'advance') {
    return {
      ...state,
      used: 0,
      seconds: state.seconds + 10,
      statusCode: 200,
      response: 'Window refreshed (+10s) · Request quota reset to 0/4.',
    };
  }
  if (action === 'finish') {
    if (state.active === 0) return state;
    return {
      ...state,
      active: state.active - 1,
      statusCode: 200,
      response: 'Lease released · One in-flight concurrency permit returned.',
    };
  }
  if (state.used >= QUOTA) {
    return {
      ...state,
      statusCode: 429,
      response: 'HTTP 429 Too Many Requests · Rate quota exhausted (4/4). Atomic Lua kept permits untouched.',
    };
  }
  if (state.active >= PERMITS) {
    return {
      ...state,
      statusCode: 429,
      response: 'HTTP 429 Too Many Requests · Concurrency cap reached (2/2). Rate quota left unconsumed.',
    };
  }
  return {
    ...state,
    used: state.used + 1,
    active: state.active + 1,
    statusCode: 200,
    response: 'HTTP 200 OK · Admitted atomically (1 rate slot + 1 concurrency lease acquired).',
  };
}

function Meter({ label, value, max }: { label: string; value: number; max: number }) {
  return (
    <div>
      <div className="mk-pg-meter-head">
        <span>{label}</span>
        <span style={{ fontFamily: 'var(--sl-font-mono)' }}>
          {value}/{max}
        </span>
      </div>
      <div className="mk-pg-bars" aria-hidden="true">
        {Array.from({ length: max }, (_, idx) => (
          <span key={idx} className={`mk-pg-bar ${idx < value ? 'is-filled' : ''}`} />
        ))}
      </div>
    </div>
  );
}

export default function TrafficControlPlayground() {
  const [state, dispatch] = useReducer(reducer, initialState);

  return (
    <section aria-label="TrafficControl atomic rate limiter simulation" className="mk-playground not-content">
      <div className="mk-pg-head">
        <div>
          <div className="mk-pg-kicker">TrafficControl</div>
          <h3 className="mk-pg-title">Request simulator</h3>
        </div>
        <div className="mk-pg-pills">
          <span className="mk-pg-pill">t = {state.seconds}s</span>
          <span className={`mk-pg-pill ${state.statusCode === 429 ? 'is-429' : 'is-200'}`}>
            {state.statusCode}
          </span>
        </div>
      </div>

      <div className="mk-pg-meters">
        <Meter label="Rate quota (10s)" value={state.used} max={QUOTA} />
        <Meter label="Active permits" value={state.active} max={PERMITS} />
      </div>

      <div className="mk-pg-actions">
        <button type="button" onClick={() => dispatch('send')} className="mk-pg-btn is-primary">
          Send Request
        </button>
        <button type="button" onClick={() => dispatch('finish')} disabled={state.active === 0} className="mk-pg-btn">
          Release Permit
        </button>
        <button type="button" onClick={() => dispatch('advance')} className="mk-pg-btn">
          Advance 10s
        </button>
        <button type="button" onClick={() => dispatch('reset')} className="mk-pg-btn">
          Reset
        </button>
      </div>

      <div role="status" className="mk-pg-status">
        <span key={state.response}>{state.response}</span>
      </div>
    </section>
  );
}
