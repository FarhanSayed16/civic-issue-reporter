// File: E:/civic-reporter/apps/web/src/features/issue-map/MapView.jsx
import React from 'react';
import PropTypes from 'prop-types';
// ✅ 1. Import ZoomControl
import { MapContainer, TileLayer, Marker, Popup, ZoomControl } from 'react-leaflet';

import { cleanIssueText } from '@/utils/textHelpers';

export function MapView({ issues }) {
  const position = [19.0760, 72.8777];

  return (
    <MapContainer center={position} zoom={12} zoomControl={false} style={{ height: '100%', width: '100%' }}>
      <TileLayer
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
      />
      <ZoomControl position="bottomright" />

      {(issues || []).map((issue) => {
        const lat = parseFloat(issue.lat ?? issue.latitude);
        const lng = parseFloat(issue.lng ?? issue.longitude);
        if (Number.isNaN(lat) || Number.isNaN(lng)) return null;
        return (
          <Marker key={issue.id} position={[lat, lng]}>
            <Popup>
              <b>Report #{issue.id}</b>
              <br />
              {cleanIssueText(issue.description)}
            </Popup>
          </Marker>
        );
      })}
    </MapContainer>
  );
}

MapView.propTypes = {
  issues: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.number.isRequired,
      lat: PropTypes.number,
      lng: PropTypes.number,
      latitude: PropTypes.number,
      longitude: PropTypes.number,
      description: PropTypes.string,
    })
  ).isRequired,
};