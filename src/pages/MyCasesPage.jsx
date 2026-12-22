import { AppLayout } from '@/components/AppLayout';
// src/pages/MyCasesPage.jsx
import { useState, useEffect } from "react";
import api, { apiError } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";

export function MyCasesPage() {
  const [isSaving, setIsSaving] = useState(false);
  const [cases, setCases] = useState([]);
  const [error, setError] = useState('');
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(true); // Added loading state

  // Function to fetch cases from the backend
  const fetchCases = async () => {
    setLoading(true);
    setError('');
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        console.warn("No auth token found, cannot fetch cases.");
        setLoading(false); // Stop loading if no token
        return;
      }

      const res = await api.get("/cases", {
        headers: { "auth-token": token },
      });
      setCases(res.data);
    } catch (error) {
      setError(apiError(error, "Unable to load cases."));
      // Handle potential 401/400 errors (invalid token) - maybe redirect to login?
    } finally {
      setLoading(false); // Stop loading after fetch completes/fails
    }
  };

  // Fetch cases when the component loads
  useEffect(() => {
    fetchCases();
  }, []);

  // Handle form submission to create a new case
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim() || !description.trim() || isSaving) return; // Basic validation

    setIsSaving(true);
    setError('');
    try {
      const token = localStorage.getItem("token");
      if (!token) return;

      await api.post("/cases",
          { title, description },
          { headers: { "auth-token": token } }
      );
      // Reset form and refetch cases to show the new one
      setTitle("");
      setDescription("");
      fetchCases(); // Refresh the list
    } catch (error) {
      console.error("Error saving case:", error);
      setError(apiError(error, "Failed to save case. Please try again."));
    } finally { setIsSaving(false); }
  };

  return (
    <AppLayout pageTitle="My Cases">
        {/* ------------------------------------ */}

        <main className="flex-1 p-4 lg:p-6 grid gap-6 md:grid-cols-2">
          {/* Form to add a new case */}
          <div className="space-y-4">
            {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
            <h2 className="text-xl font-bold">Add a New Case</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="title">Case Title</Label>
                <Input id="title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g., Property Dispute in Pune" required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="description">Description / Notes</Label>
                <Textarea id="description" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Add key details, dates, or next steps..." required />
              </div>
              <Button type="submit" disabled={isSaving || !title.trim() || !description.trim()}>{isSaving ? "Saving…" : "Save case"}</Button>
            </form>
          </div>
          {/* List of existing cases */}
          <div className="space-y-4">
            <h2 className="text-xl font-bold">Saved Cases</h2>
            <div className="space-y-4"> {/* Added scroll */}
                {loading ? (
                    <p className="text-sm text-muted-foreground">Loading cases...</p>
                ) : (
                    cases.length > 0 ? cases.map((caseItem) => (
                        <Card key={caseItem._id}>
                            <CardHeader>
                                <CardTitle>{caseItem.title}</CardTitle>
                                <CardDescription>Saved on: {new Date(caseItem.createdAt).toLocaleDateString()}</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <p className="text-sm text-muted-foreground whitespace-pre-wrap break-words">{caseItem.description}</p>
                            </CardContent>
                        </Card>
                    )) : (
                        <p className="text-sm text-muted-foreground">You have no saved cases yet.</p>
                    )
                )}
            </div>
          </div>
        </main>
    </AppLayout>
  );
}