
const API_URL = "http://localhost:8000";

export type Patient = {
  id: number;
  name: string;
  age: number;
  condition: string;
};

export async function getPatients(): Promise<Patient[]> {
  const response = await fetch(`${API_URL}/patients`, {
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error("Could not load patients");
  }

  return response.json();
}

export async function addPatient(patient: {
  name: string;
  age: number;
  condition: string;
}): Promise<Patient> {
  const response = await fetch(`${API_URL}/patients`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(patient),
  });

  if (!response.ok) {
    throw new Error("Could not save patient");
  }

  return response.json();
}
