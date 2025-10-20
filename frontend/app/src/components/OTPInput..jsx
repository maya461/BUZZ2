import React, { useState } from "react";

const OTPInput = ({ length = 6, onChange }) => {
  const [otp, setOtp] = useState(Array(length).fill(""));

  const handleChange = (e, index) => {
    const value = e.target.value.replace(/[^0-9]/g, ""); // only numbers
    if (!value) return;

    const newOtp = [...otp];
    newOtp[index] = value[0]; // only first digit
    setOtp(newOtp);
    onChange(newOtp.join(""));

    // focus next input
    if (index < length - 1) {
      const nextInput = document.getElementById(`otp-${index + 1}`);
      if (nextInput) nextInput.focus();
    }
  };

  return (
    <div className="flex gap-2 justify-center mt-2">
      {otp.map((val, idx) => (
        <input
          key={idx}
          id={`otp-${idx}`}
          type="text"
          maxLength="1"
          className="input text-center w-10"
          value={val}
          onChange={(e) => handleChange(e, idx)}
        />
      ))}
    </div>
  );
};

export default OTPInput;
