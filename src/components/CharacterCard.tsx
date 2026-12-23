import type { Character } from "../types";
import { Link } from "react-router-dom";

interface CharacterCardProps {
  character: Character;
  to: string;
}

function CharacterCard({ character, to }: CharacterCardProps) {
  return (
    <li>
      <Link to={to} className="character-card">
        <h2>{character.name}</h2>
        <img src={character.image} alt={character.name} width={150} />
        <p>
          {character.status} {character.species}
        </p>
      </Link>
    </li>
  );
}

export default CharacterCard;
