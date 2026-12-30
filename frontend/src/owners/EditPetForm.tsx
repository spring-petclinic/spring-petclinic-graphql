import {
  useAllPetTypesQuery,
  useUpdatePetMutation,
} from "@/generated/graphql-types.ts";
import dayjs from "dayjs";
import { useForm } from "react-hook-form";
import Heading from "@/components/Heading.tsx";
import Input from "@/components/Input.tsx";
import Label from "@/components/Label.tsx";
import Select from "@/components/Select.tsx";
import ButtonBar from "@/components/ButtonBar.tsx";
import Button from "@/components/Button.tsx";
import { Section } from "@/components/Section.tsx";

type PetFormData = {
  name: string;
  birthDate: string;
  typeId: string;
};

type EditPetFormProps = {
  pet: {
    id: number;
    name: string;
    birthDate: string;
    type: {
      id: number;
      name: string;
    };
  };
  onFinish(): void;
};

function toHtmlDate(petclinicDate: string): string {
  return petclinicDate.replace(/\//g, "-");
}

export default function EditPetForm({ pet, onFinish }: EditPetFormProps) {
  const {
    loading: petTypesLoading,
    data: petTypesData,
    error: petTypesError,
  } = useAllPetTypesQuery();
  const [updatePet, { called, loading, error }] = useUpdatePetMutation();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<PetFormData>({
    defaultValues: {
      name: pet.name,
      birthDate: toHtmlDate(pet.birthDate),
      typeId: String(pet.type.id),
    },
  });

  const petTypeOptions = petTypesData
    ? petTypesData.pettypes.map((petType) => ({
        value: petType.id,
        label: petType.name,
      }))
    : null;

  async function handleSaveClick({ name, birthDate, typeId }: PetFormData) {
    const petclinicDate = dayjs(birthDate).format("YYYY/MM/DD");
    const result = await updatePet({
      variables: {
        input: {
          petId: pet.id,
          name: name.trim(),
          birthDate: petclinicDate,
          typeId: Number(typeId),
        },
      },
    });
    if (result.data) {
      onFinish();
    }
  }

  return (
    <Section aria-label={`Edit pet ${pet.name}`}>
      <Heading level="3">Edit {pet.name}</Heading>

      <Input
        type="text"
        {...register("name", { required: true })}
        label="Name"
        error={errors.name && "Please enter a valid name"}
      />
      <Input
        type="date"
        {...register("birthDate", { required: true })}
        label="Birth Date"
        error={errors.birthDate && "Please enter a valid birth date"}
      />
      {petTypesError && <Label>Could not load pet types.</Label>}
      {petTypesLoading && <Label type="info">Loading pet types...</Label>}
      {petTypeOptions && (
        <Select
          {...register("typeId", { required: true })}
          label="Type"
          options={petTypeOptions}
          defaultValue={pet.type.id}
        />
      )}
      <ButtonBar align="left">
        {called && loading ? (
          <Button disabled>Saving...</Button>
        ) : (
          <Button onClick={handleSubmit(handleSaveClick)}>Save</Button>
        )}
        <Button type="secondary" onClick={onFinish}>
          Cancel
        </Button>
      </ButtonBar>
      {error && <Label>Saving failed</Label>}
    </Section>
  );
}
