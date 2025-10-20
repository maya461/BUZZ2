import React, { useState } from "react";

const SearchBar = ({ onSearch }) => {
  const [college, setCollege] = useState("");
  const [keywords, setKeywords] = useState("");

  const handleSearch = () => {
    onSearch({ college, keywords });
  };

  return (
    <div className="flex gap-2 mb-4">
      <input
        type="text"
        placeholder="Search College"
        className="input"
        value={college}
        onChange={(e) => setCollege(e.target.value)}
      />
      <input
        type="text"
        placeholder="Keywords (comma separated)"
        className="input"
        value={keywords}
        onChange={(e) => setKeywords(e.target.value)}
      />
      <button className="btn" onClick={handleSearch}>Search</button>
    </div>
  );
};

export default SearchBar;
