import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { useState } from "react";
import { Search, Award, Clock, Users } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

interface Coach {
  id: string;
  userId: string;
  specialization: string[];
  certifications: string[];
  bio: string | null;
  yearsExperience: number | null;
  isActive: boolean;
  user: {
    id: string;
    username: string;
    email: string;
  };
}

export default function Coaches() {
  const [searchTerm, setSearchTerm] = useState("");

  const { data: coaches = [], isLoading } = useQuery<Coach[]>({
    queryKey: ['/api/coaches']
  });

  const filteredCoaches = coaches.filter(coach => {
    const searchLower = searchTerm.toLowerCase();
    return (
      coach.user.username.toLowerCase().includes(searchLower) ||
      coach.specialization.some(s => s.toLowerCase().includes(searchLower)) ||
      coach.certifications.some(c => c.toLowerCase().includes(searchLower)) ||
      (coach.bio && coach.bio.toLowerCase().includes(searchLower))
    );
  });

  if (isLoading) {
    return (
      <div className="container mx-auto p-6 space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight" data-testid="text-page-title">Coaches</h1>
          <p className="text-muted-foreground">
            Discover certified coaches on the platform
          </p>
        </div>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <Card key={i}>
              <CardHeader>
                <Skeleton className="h-12 w-12 rounded-full" />
                <Skeleton className="h-4 w-32 mt-4" />
                <Skeleton className="h-3 w-24" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-16 w-full" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex flex-col gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight" data-testid="text-page-title">Coaches</h1>
          <p className="text-muted-foreground">
            Connect with certified coaches specializing in fitness, nutrition, and wellness
          </p>
        </div>

        <div className="flex items-center gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              type="text"
              placeholder="Search by name, specialization, or certification..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9"
              data-testid="input-search-coaches"
            />
          </div>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {filteredCoaches.length === 0 ? (
          <div className="col-span-full text-center py-12">
            <Users className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <p className="text-lg font-medium">No coaches found</p>
            <p className="text-sm text-muted-foreground">
              {searchTerm ? "Try adjusting your search criteria" : "No coaches have registered yet"}
            </p>
          </div>
        ) : (
          filteredCoaches.map((coach) => (
            <Card key={coach.id} className="hover-elevate" data-testid={`card-coach-${coach.id}`}>
              <CardHeader>
                <div className="flex items-start gap-4">
                  <Avatar className="h-12 w-12">
                    <AvatarFallback className="text-lg">
                      {coach.user.username.substring(0, 2).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <CardTitle className="text-lg" data-testid={`text-coach-name-${coach.id}`}>
                      {coach.user.username}
                    </CardTitle>
                    <CardDescription className="text-xs truncate" data-testid={`text-coach-email-${coach.id}`}>
                      {coach.user.email}
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {coach.bio && (
                  <p className="text-sm text-muted-foreground line-clamp-3" data-testid={`text-coach-bio-${coach.id}`}>
                    {coach.bio}
                  </p>
                )}

                {coach.specialization && coach.specialization.length > 0 && (
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <Award className="h-3 w-3" />
                      <span>Specializations</span>
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {coach.specialization.map((spec, index) => (
                        <Badge key={index} variant="secondary" className="text-xs" data-testid={`badge-specialization-${coach.id}-${index}`}>
                          {spec}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}

                {coach.certifications && coach.certifications.length > 0 && (
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <Award className="h-3 w-3" />
                      <span>Certifications</span>
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {coach.certifications.map((cert, index) => (
                        <Badge key={index} variant="outline" className="text-xs" data-testid={`badge-certification-${coach.id}-${index}`}>
                          {cert}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}

                {coach.yearsExperience !== null && (
                  <div className="flex items-center gap-2 text-sm">
                    <Clock className="h-4 w-4 text-muted-foreground" />
                    <span className="text-muted-foreground" data-testid={`text-experience-${coach.id}`}>
                      {coach.yearsExperience} {coach.yearsExperience === 1 ? 'year' : 'years'} experience
                    </span>
                  </div>
                )}
              </CardContent>
            </Card>
          ))
        )}
      </div>

      <div className="text-center text-sm text-muted-foreground py-4">
        <p>Showing {filteredCoaches.length} of {coaches.length} coaches</p>
      </div>
    </div>
  );
}
