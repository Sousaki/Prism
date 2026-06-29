import { useEffect, useState, useRef } from 'react';
import * as THREE from 'three';

export function useImageTexture(textureUrl) {
  const [map, setMap] = useState(null);
  const [loading, setLoading] = useState(false);
  const mapRef = useRef(null);
  const loadIdRef = useRef(0);

  const disposeMap = () => {
    if (mapRef.current) {
      mapRef.current.dispose();
      mapRef.current = null;
    }
    setMap(null);
  };

  useEffect(() => {
    const loadId = ++loadIdRef.current;
    disposeMap();

    if (!textureUrl) {
      setLoading(false);
      return;
    }

    setLoading(true);
    const loader = new THREE.TextureLoader();

    loader.load(
      textureUrl,
      (tex) => {
        if (loadId !== loadIdRef.current) {
          tex.dispose();
          return;
        }
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.needsUpdate = true;
        mapRef.current = tex;
        setMap(tex);
        setLoading(false);
      },
      undefined,
      () => {
        if (loadId === loadIdRef.current) {
          disposeMap();
          setLoading(false);
        }
      },
    );

    return () => {
      loadIdRef.current += 1;
    };
  }, [textureUrl]);

  useEffect(() => () => disposeMap(), []);

  return { map, loading, hasImage: Boolean(map) };
}
