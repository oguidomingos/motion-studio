import React, { useMemo, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import type { IconDefinition } from '@fortawesome/fontawesome-svg-core';
import * as solid from '@fortawesome/free-solid-svg-icons';
import * as regular from '@fortawesome/free-regular-svg-icons';
import * as brands from '@fortawesome/free-brands-svg-icons';
import './IconPicker.css';

export interface IconPickerProps {
  value: string;
  onChange: (key: string, name?: string) => void;
}

const pickIcons = (pack: Record<string, IconDefinition>, prefix: string) =>
  Object.entries(pack)
    .filter(([key]) => key.startsWith(prefix))
    .map(([, icon]) => icon);

const SOLID = pickIcons(solid as any, 'fa');
const REGULAR = pickIcons(regular as any, 'fa');
const BRANDS = pickIcons(brands as any, 'fa');

const ALL_ICONS: IconDefinition[] = [...SOLID, ...REGULAR, ...BRANDS];

const IconPicker: React.FC<IconPickerProps> = ({ value, onChange }) => {
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    if (!query) return ALL_ICONS;
    const q = query.toLowerCase();
    return ALL_ICONS.filter((icon) => icon.iconName.toLowerCase().includes(q));
  }, [query]);

  return (
    <div className="icon-picker">
      <div className="icon-picker-header">
        <input
          type="text"
          placeholder={`Buscar ícone (${ALL_ICONS.length})`}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>
      <div className="icon-grid">
        {filtered.map((icon) => {
          const key = icon.iconName;
          return (
            <button
              key={key}
              className={`icon-item ${value === key ? 'selected' : ''}`}
              onClick={() => onChange(key, key)}
              title={key}
            >
              <FontAwesomeIcon icon={icon} />
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default IconPicker;
