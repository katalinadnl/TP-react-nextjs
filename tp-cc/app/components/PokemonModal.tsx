'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { Pokemon } from '../types/pokemon';

interface PokemonModalProps {
  pokedexId: number;
  onClose: () => void;
}

const API_BASE_URL = 'https://nestjs-pokedex-api.vercel.app';

export default function PokemonModal({ pokedexId, onClose }: PokemonModalProps) {
  const [pokemon, setPokemon] = useState<Pokemon | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPokemonDetails = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/pokemons/${pokedexId}`);
        const data = await response.json();
        setPokemon(data);
      } catch (error) {
        console.error('Error fetching pokemon details:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchPokemonDetails();
  }, [pokedexId]);

  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, []);

  if (loading) {
    return (
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-lg p-8">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto"></div>
        </div>
      </div>
    );
  }

  if (!pokemon) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 bg-white border-b border-gray-200 p-6 rounded-t-2xl">
          <div className="flex justify-between items-start">
            <div className="flex items-center">
              <h2 className="text-4xl font-bold capitalize text-gray-900 mb-2">{pokemon.name}</h2>
                <Image
                    src={pokemon.sprite}
                    alt={`${pokemon.name} sprite`}
                    width={48}
                    height={48}
                    className="object-contain"
                />
            </div>

            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 rounded-full p-2 transition-colors"
              aria-label="Close"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
          <div className="flex flex-wrap gap-2 mt-4">
            {pokemon.types.map((type) => (
              <span
                key={type.id}
                className="bg-blue-100 px-4 py-2 rounded-full text-sm font-semibold text-blue-800"
              >
                {type.name}
              </span>
            ))}
          </div>
        </div>

        <div className="p-6">
          <div className="flex justify-center mb-8 bg-gray-50 rounded-xl p-8">
            <div className="w-64 h-64 flex-shrink-0">
              <Image
                src={pokemon.image}
                alt={pokemon.name}
                width={256}
                height={256}
                className="object-contain w-full h-full"
                priority
              />
            </div>
          </div>

          <div className="mb-8">
            <h3 className="text-2xl font-bold text-gray-900 mb-4">Statistiques</h3>
            <div className="flex flex-wrap justify-evenly gap-2">
              <StatCircle label="HP" value={pokemon.stats.HP} />
              <StatCircle label="Attaque" value={pokemon.stats.attack} />
              <StatCircle label="Défense" value={pokemon.stats.defense} />
              <StatCircle label="Attaque Spéciale" value={pokemon.stats.special_attack} />
              <StatCircle label="Défense Spéciale" value={pokemon.stats.special_defense} />
              <StatCircle label="Vitesse" value={pokemon.stats.speed} />
            </div>
          </div>

          {pokemon.evolutions && pokemon.evolutions.length > 0 && (
            <div className="mb-6">
              <h3 className="text-2xl font-bold text-gray-900 mb-4">Évolutions</h3>
              <div className="flex flex-wrap gap-4">
                {pokemon.evolutions.map((evolution) => (
                  <div
                    key={evolution.pokedexId}
                    className="bg-gray-50 rounded-lg p-4 flex items-center gap-3 border border-gray-200"
                  >
                    <div className="text-gray-900 font-medium capitalize">
                      {evolution.name}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
          <button
            onClick={onClose}
            className="w-full bg-blue-500 hover:bg-blue-600 text-white font-bold py-3 px-6 rounded-lg transition-colors"
          >
            Retour à la liste
          </button>
        </div>
      </div>
    </div>
  );
}

interface StatCircleProps {
  label: string;
  value: number;
}

function StatCircle({ label, value }: StatCircleProps) {
  return (
    <div className="flex flex-col items-center">
      <div className="w-14 h-14 rounded-full bg-blue-100 flex items-center justify-center mb-1">
        <span className="text-lg font-bold text-blue-600">{value}</span>
      </div>
      <span className="text-xs font-semibold text-gray-700 text-center">{label}</span>
    </div>
  );
}