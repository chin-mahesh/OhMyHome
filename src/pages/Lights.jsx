import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

const hours = Array.from({ length: 12 }, (_, i) => i + 1);
const minutes = Array.from({ length: 60 }, (_, i) => i);

// Helper functions (as before)
function timeTo24hr(hour, min, ampm) {
  let h = Number(hour);
  if (ampm === "PM" && h !== 12) h += 12;
  if (ampm === "AM" && h === 12) h = 0;
  return { hour: h, min: Number(min) };
}
function minutesSinceMidnight({ hour, min }) {
  return hour * 60 + min;
}
function formatScheduleTime(t) {
  return `${t.from.hour}:${String(t.from.min).padStart(2, "0")} ${t.from.ampm} – ${t.to.hour}:${String(t.to.min).padStart(2, "0")} ${t.to.ampm}`;
}
function isTimeInRange(current, from, to) {
  const c = minutesSinceMidnight(timeTo24hr(current.hr, current.min, current.ampm));
  const start = minutesSinceMidnight(timeTo24hr(from.hour, from.min, from.ampm));
  const end = minutesSinceMidnight(timeTo24hr(to.hour, to.min, to.ampm));
  if (start <= end) {
    return c >= start && c < end;
  } else {
    return c >= start || c < end;
  }
}

// Modified Lights: accepts lightStatus and setManualOverride as props!
export default function Lights({ schedules, setSchedules, lightStatus, setManualOverride }) {
  const navigate = useNavigate();

  const [now, setNow] = useState(() => {
    const d = new Date();
    let h = d.getHours();
    const ampm = h >= 12 ? "PM" : "AM";
    h = h % 12 || 12;
    return { hr: h, min: d.getMinutes(), ampm };
  });

  useEffect(() => {
    const id = setInterval(() => {
      const d = new Date();
      let h = d.getHours();
      const ampm = h >= 12 ? "PM" : "AM";
      h = h % 12 || 12;
      setNow({ hr: h, min: d.getMinutes(), ampm });
    }, 10000);
    return () => clearInterval(id);
  }, []);

  // Adder state
  const [showAdder, setShowAdder] = useState(false);
  const [fromHour, setFromHour] = useState(8);
  const [fromMinute, setFromMinute] = useState(0);
  const [fromAMPM, setFromAMPM] = useState("PM");
  const [toHour, setToHour] = useState(10);
  const [toMinute, setToMinute] = useState(0);
  const [toAMPM, setToAMPM] = useState("PM");

  // Save/Cancel adder logic
  const addSchedule = () => {
    setSchedules(prev => [
      ...prev,
      {
        from: { hour: fromHour, min: fromMinute, ampm: fromAMPM },
        to: { hour: toHour, min: toMinute, ampm: toAMPM }
      }
    ]);
    setShowAdder(false);
  };
  const cancelAdd = () => setShowAdder(false);

  // Remove schedule
  const removeSchedule = idx => setSchedules(s => s.filter((_, i) => i !== idx));

  // Instead of re-calculating status, just use prop lightStatus for global sync
  return (
    <div className="bg-brand-bg min-h-screen w-full flex flex-col items-center pt-14">
      {/* Top bar with status */}
      <div className="w-full flex items-center justify-between px-8 mb-10">
       
        <div className="flex items-center gap-4">
          <span className="text-2xl font-bold text-brand-primary tracking-wide">Lights</span>
          <span className={`px-3 py-1 font-bold rounded-full text-lg ${lightStatus ? "bg-green-500 text-white" : "bg-slate-500 text-white"}`}>
            {lightStatus ? "ON" : "OFF"}
          </span>
        </div>
        <div />
      </div>

      {/* ML Schedule Table */}
      <div className="w-full max-w-2xl mb-8">
        <div className="flex flex-row justify-between items-center mb-1">
          <span className="text-xl font-bold text-brand-primary">ML Schedule</span>
        </div>
        <div className="w-full bg-brand-bg rounded-2xl shadow-lg p-4 border-2 border-brand-primary">
          <table className="w-full table-auto">
            <thead>
              <tr>
                <th className="py-2 text-brand-primary text-lg font-semibold">Time</th>
                <th className="py-2 text-brand-primary text-lg font-semibold">Status</th>
                <th className="py-2 text-brand-primary text-lg font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody>
              {schedules.length === 0 ? (
                <tr>
                  <td className="text-center py-4 text-gray-400" colSpan={3}>No schedules set</td>
                </tr>
              ) : (
                schedules.map((sched, i) => {
                  const active = isTimeInRange(now, sched.from, sched.to);
                  return (
                    <tr key={i}>
                      <td className="py-2 text-lg text-brand-primary text-center">{formatScheduleTime(sched)}</td>
                      <td className="py-2 text-lg text-center">
                        <span className={`px-4 py-1 rounded-full font-bold text-md ${active ? "bg-green-500 text-white" : "bg-slate-500 text-white"}`}>
                          {active ? "ON" : "OFF"}
                        </span>
                      </td>
                      <td className="py-2 text-lg text-center">
                        <button
                          className="bg-red-400 px-2 py-1 text-white rounded font-bold"
                          title="Delete"
                          onClick={() => removeSchedule(i)}
                        >🗑</button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* My Schedule (plus to add new) */}
      <div className="w-full max-w-2xl mb-16">
        <div className="flex flex-row items-center gap-2 mb-2">
          <span className="text-lg font-bold text-brand-primary">My Schedule</span>
          {!showAdder && (
            <button
              className="ml-1 px-3 py-1 bg-brand-primary text-white rounded-full text-2xl font-bold"
              onClick={() => setShowAdder(true)}>+</button>
          )}
        </div>
        {showAdder && (
          <div className="bg-brand-bg rounded-lg shadow p-6 flex flex-col gap-4 border-2 border-brand-primary">
            <div className="flex gap-8 w-full justify-center items-center">
              <div className="flex flex-col items-center">
                <span className="mb-1 text-md text-brand-primary font-bold">FROM</span>
                <div className="flex flex-row items-center gap-2">
                  <select value={fromHour} onChange={e => setFromHour(Number(e.target.value))}
                          className="px-3 py-2 text-lg rounded bg-brand-primary text-white font-bold">
                    {hours.map(h => <option key={h} value={h}>{h}</option>)}
                  </select>
                  <span className="text-2xl text-brand-primary">:</span>
                  <select value={fromMinute} onChange={e => setFromMinute(Number(e.target.value))}
                          className="px-3 py-2 text-lg rounded bg-brand-primary text-white font-bold">
                    {minutes.map(m => <option key={m} value={m}>{String(m).padStart(2, "0")}</option>)}
                  </select>
                  <select value={fromAMPM} onChange={e => setFromAMPM(e.target.value)}
                          className="px-2 py-2 text-lg rounded bg-brand-primary text-white font-bold">
                    <option value="AM">AM</option>
                    <option value="PM">PM</option>
                  </select>
                </div>
              </div>
              <div className="flex flex-col items-center">
                <span className="mb-1 text-md text-brand-primary font-bold">TO</span>
                <div className="flex flex-row items-center gap-2">
                  <select value={toHour} onChange={e => setToHour(Number(e.target.value))}
                          className="px-3 py-2 text-lg rounded bg-brand-primary text-white font-bold">
                    {hours.map(h => <option key={h} value={h}>{h}</option>)}
                  </select>
                  <span className="text-2xl text-brand-primary">:</span>
                  <select value={toMinute} onChange={e => setToMinute(Number(e.target.value))}
                          className="px-3 py-2 text-lg rounded bg-brand-primary text-white font-bold">
                    {minutes.map(m => <option key={m} value={m}>{String(m).padStart(2, "0")}</option>)}
                  </select>
                  <select value={toAMPM} onChange={e => setToAMPM(e.target.value)}
                          className="px-2 py-2 text-lg rounded bg-brand-primary text-white font-bold">
                    <option value="AM">AM</option>
                    <option value="PM">PM</option>
                  </select>
                </div>
              </div>
            </div>
            <div className="flex w-full justify-between pt-5">
              <button
                className="bg-red-500 px-8 py-3 text-white font-bold rounded-full text-lg"
                onClick={cancelAdd}
              >Cancel</button>
              <button
                className="bg-green-500 px-8 py-3 text-white font-bold rounded-full text-lg"
                onClick={addSchedule}
              >Save</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
