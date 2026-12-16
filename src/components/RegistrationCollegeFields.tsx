import React, { useState } from 'react';
import { AcademicDetails, validateCollegeName } from '../utils/validateCollege';

interface Props {
  value: AcademicDetails;
  onChange: (updated: AcademicDetails) => void;
}

export function RegistrationCollegeFields({ value, onChange }: Props) {
  const [collegeTouched, setCollegeTouched] = useState(false);

  const collegeError = collegeTouched ? validateCollegeName(value.college) : null;
  const charCount = value.college.trim().length;

  const updateField = (field: keyof AcademicDetails, val: string) => {
    onChange({
      ...value,
      [field]: val,
    });
  };

  return (
    <div className="space-y-4">
      {/* 1. Full College Name */}
      <div>
        <div className="flex justify-between items-center mb-1">
          <label className="block text-sm font-medium">
            Full College / University Name <span className="text-red-500">*</span>
          </label>
          <span
            className={`text-xs ${
              charCount >= 15 ? 'text-emerald-400' : 'text-amber-400'
            }`}
          >
            {charCount}/15 min chars
          </span>
        </div>

        <input
          type="text"
          required
          minLength={15}
          maxLength={120}
          placeholder="e.g., St. Joseph's College (Autonomous), Tiruchirappalli"
          value={value.college}
          onBlur={() => setCollegeTouched(true)}
          onChange={(e) => updateField('college', e.target.value)}
          className={`w-full rounded-lg border px-3 py-2 bg-transparent focus:outline-none ${
            collegeError
              ? 'border-red-500 focus:border-red-500'
              : 'border-white/20 focus:border-cyan-400'
          }`}
        />

        {collegeError ? (
          <p className="mt-1 text-xs text-red-400">{collegeError}</p>
        ) : (
          <p className="mt-1 text-xs text-gray-400">
            Write the complete official name (no short forms like SJC, JMC, or NIT). Used directly on your e-certificate.
          </p>
        )}
      </div>

      {/* 2. Degree */}
      <div>
        <label className="block text-sm font-medium mb-1">
          Degree <span className="text-red-500">*</span>
        </label>
        <input
          type="text"
          required
          minLength={2}
          maxLength={40}
          placeholder="e.g., B.Sc, B.Tech, M.Sc, MCA, BCA"
          value={value.degree}
          onChange={(e) => updateField('degree', e.target.value)}
          className="w-full rounded-lg border border-white/20 px-3 py-2 bg-transparent focus:border-cyan-400 focus:outline-none"
        />
      </div>

      {/* 3. Department / Specialization */}
      <div>
        <label className="block text-sm font-medium mb-1">
          Department / Specialization <span className="text-red-500">*</span>
        </label>
        <input
          type="text"
          required
          minLength={4}
          maxLength={80}
          placeholder="e.g., Data Science, Computer Science, Artificial Intelligence"
          value={value.specialization}
          onChange={(e) => updateField('specialization', e.target.value)}
          className="w-full rounded-lg border border-white/20 px-3 py-2 bg-transparent focus:border-cyan-400 focus:outline-none"
        />
      </div>
    </div>
  );
}