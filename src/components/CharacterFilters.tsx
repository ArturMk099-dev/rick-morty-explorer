import type { DropdownOption, CharacterSort } from "../types";
import { parseCharacterSort } from "../utils/characterSort";
import Dropdown from "./Dropdown";
interface CharacterFiltersProps {
  searchQuery: string;
  selectedStatus: string;
  selectedGender: string;
  statusOptions: string[];
  genderOptions: string[];
  isLoading: boolean;
  selectedSort: CharacterSort;
  onSortChange: (value: CharacterSort) => void;
  onSearchChange: (value: string) => void;
  onStatusChange: (value: string) => void;
  onGenderChange: (value: string) => void;
  onApply: () => void;
}

function CharacterFilters(props: CharacterFiltersProps) {
  const statusDropdownOptions: DropdownOption[] = [
    { value: "", label: "All statuses" },
    ...props.statusOptions.map((status) => {
      return { value: status.toLowerCase(), label: status };
    }),
  ];
  const genderDropdownOptions: DropdownOption[] = [
    { value: "", label: "All genders" },
    ...props.genderOptions.map((gender) => {
      return { value: gender.toLowerCase(), label: gender };
    }),
  ];
  const sortDropdownOptions: DropdownOption[] = [
    { value: "id-asc", label: "ID: Low to high" },
    { value: "id-desc", label: "ID: High to low" },
    { value: "name-asc", label: "Name: A–Z" },
    { value: "name-desc", label: "Name: Z–A" },
  ];
  return (
    <div className="filters">
      <label>
        Search by name
        <input
          type="search"
          placeholder="Search characters..."
          value={props.searchQuery}
          onChange={(event) => props.onSearchChange(event.target.value)}
        />
      </label>
      <Dropdown
        label="Status"
        value={props.selectedStatus}
        options={statusDropdownOptions}
        onChange={props.onStatusChange}
      />
      <Dropdown
        label="Gender"
        value={props.selectedGender}
        options={genderDropdownOptions}
        onChange={props.onGenderChange}
      />
      <Dropdown
        label="Sort by"
        value={props.selectedSort}
        options={sortDropdownOptions}
        onChange={(value) => props.onSortChange(parseCharacterSort(value))}
      />
      <button type="button" onClick={() => props.onSearchChange("")}>
        Clear Search
      </button>
      <button
        type="button"
        className="button-primary"
        disabled={props.isLoading}
        onClick={props.onApply}
      >
        Load Characters
      </button>
    </div>
  );
}

export default CharacterFilters;
