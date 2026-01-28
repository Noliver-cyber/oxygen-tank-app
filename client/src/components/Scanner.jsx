import React, { useEffect, useRef, useState } from 'react';
import { BrowserMultiFormatReader, NotFoundException } from '@zxing/library';

function Scanner({ onScan }) {
    const videoRef = useRef(null);
    const [error, setError] = useState('');
    const [manualCode, setManualCode] = useState('');
    const codeReader = useRef(new BrowserMultiFormatReader());
    const [scanning, setScanning] = useState(true);

    useEffect(() => {
        if (!scanning) return;

        let selectedDeviceId;
        codeReader.current.listVideoInputDevices()
            .then((videoInputDevices) => {
                if (videoInputDevices.length > 0) {
                    // Prefer back camera if available, usually the last one
                    selectedDeviceId = videoInputDevices[videoInputDevices.length - 1].deviceId;
                }

                codeReader.current.decodeFromVideoDevice(
                    selectedDeviceId,
                    videoRef.current,
                    (result, err) => {
                        if (result) {
                            setScanning(false);
                            onScan(result.getText());
                        }
                        if (err && !(err instanceof NotFoundException)) {
                            console.error(err);
                        }
                    }
                );
            })
            .catch((err) => {
                console.error(err);
                setError('Camera access denied or unavailable. Use manual entry.');
                setScanning(false);
            });

        return () => {
            codeReader.current.reset();
        };
    }, [scanning, onScan]);

    const handleManualSubmit = (e) => {
        e.preventDefault();
        if (manualCode.trim()) {
            onScan(manualCode.trim());
        }
    };

    return (
        <div className="scanner-container">
            <div className="scanner-video-wrapper">
                <video
                    ref={videoRef}
                    style={{ width: '100%', height: '300px', objectFit: 'cover' }}
                />
                {scanning && <div className="scanner-overlay"></div>}
            </div>

            {error && <div className="status-pill bg-crit" style={{ marginBottom: '1rem' }}>{error}</div>}

            {!scanning && (
                <button className="btn-secondary" onClick={() => setScanning(true)}>
                    Scan Again
                </button>
            )}

            <div style={{ marginTop: '24px', borderTop: '1px solid #e2e8f0', paddingTop: '24px' }}>
                <h5 style={{ color: 'var(--color-text-muted)', marginBottom: '1rem' }}>Manual Entry Fallback</h5>
                <form onSubmit={handleManualSubmit}>
                    <div className="input-group">
                        <input
                            type="text"
                            placeholder="Enter Barcode ID (e.g. TNK-001)"
                            value={manualCode}
                            onChange={e => setManualCode(e.target.value)}
                        />
                    </div>
                    <button type="submit" className="btn-primary">Process Code</button>
                </form>
            </div>
        </div>
    );
}

export default Scanner;
