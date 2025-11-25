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
    if (!query) return ALL_ICONS.slice(0, 120); // Limitar renderização inicial
    const q = query.toLowerCase();
    return ALL_ICONS.filter((icon) => icon.iconName.toLowerCase().includes(q)).slice(0, 200);
  }, [query]);

  const handleIconClick = React.useCallback((iconName: string) => {
    onChange(iconName, iconName);
  }, [onChange]);

  return (
    <div className="icon-picker">
      <div className="icon-picker-header">
        <input
          type="text"
          placeholder={`Buscar ícone (${ALL_ICONS.length} disponíveis)`}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>
      <div className="icon-grid">
        {filtered.length === 0 && query && (
          <div style={{ padding: '20px', color: '#888', textAlign: 'center' }}>
            Nenhum ícone encontrado para "{query}"
          </div>
        )}
        {filtered.map((icon) => {
          const key = icon.iconName;
          return (
            <IconButton
              key={key}
              icon={icon}
              iconName={key}
              isSelected={value === key}
              onClick={handleIconClick}
            />
          );
        })}
        {!query && filtered.length === 120 && (
          <div style={{ padding: '10px', color: '#666', fontSize: '12px', textAlign: 'center', gridColumn: '1 / -1' }}>
            💡 Use a busca para encontrar mais ícones
          </div>
        )}
      </div>
    </div>
  );
};

// Componente memo para evitar re-renders desnecessários de cada botão
const IconButton = React.memo<{
  icon: IconDefinition;
  iconName: string;
  isSelected: boolean;
  onClick: (iconName: string) => void;
}>(({ icon, iconName, isSelected, onClick }) => (
  <button
    className={`icon-item ${isSelected ? 'selected' : ''}`}
    onClick={() => onClick(iconName)}
    title={iconName}
  >
    <FontAwesomeIcon icon={icon} />
  </button>
));

IconButton.displayName = 'IconButton';

export default React.memo(IconPicker);
