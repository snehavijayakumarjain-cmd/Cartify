import React from "react";
import "./assets/styles.css";

export function CategoryNavigation({ onCategoryClick }) {
  const categories = [
    { id: 1, name: "Electronics" },
    { id: 2, name: "Fashion" },
    { id: 3, name: "Books" },
    { id: 4, name: "Home & Kitchen" },
    { id: 5, name: "Sports & Fitness" },
    { id: 6, name: "Beauty" }
  ];

  return (
    <nav className="category-navigation">
      <ul className="category-list">
        {categories.map((category) => (
          <li
            key={category.id}
            className="category-item"
            onClick={() => onCategoryClick(category.name)}
          >
            {category.name}
          </li>
        ))}
      </ul>
    </nav>
  );
}

export default CategoryNavigation;