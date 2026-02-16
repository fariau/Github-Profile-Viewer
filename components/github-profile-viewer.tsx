"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"

type UserProfile = {
  login: string
  avatar_url: string
  html_url: string
  bio: string
  followers: number
  following: number
  location: string
}

type UserRepo = {
  id: number
  name: string
  html_url: string
  description: string | null
  stargazers_count: number
  forks_count: number
}

export default function GitHubProfileViewer() {
  const [username, setUsername] = useState("")
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [repos, setRepos] = useState<UserRepo[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchUser = async () => {
    if (!username) return

    setLoading(true)
    setError(null)

    try {
      const resProfile = await fetch(
        `https://api.github.com/users/${username}`
      )
      if (!resProfile.ok) throw new Error("User not found")

      const resRepos = await fetch(
        `https://api.github.com/users/${username}/repos?sort=updated`
      )

      const profileData = await resProfile.json()
      const reposData = await resRepos.json()

      setProfile(profileData)
      setRepos(reposData)
    } catch (err: any) {
      setError(err.message)
      setProfile(null)
      setRepos([])
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex justify-center items-start p-6 bg-muted">
      <div className="w-full max-w-4xl space-y-6">

        {/* Title */}
        <h1 className="text-3xl font-bold text-center">
          GitHub Profile Viewer
        </h1>

        {/* Search Box */}
        <Card>
          <CardContent className="flex gap-4 pt-6">
            <Input
              placeholder="Enter GitHub username..."
              value={username}
              onChange={(e) => setUsername(e.target.value)}
            />
            <Button onClick={fetchUser} disabled={loading}>
              {loading ? "Searching..." : "Search"}
            </Button>
          </CardContent>
        </Card>

        {/* Error */}
        {error && (
          <Card className="border-red-500">
            <CardContent className="pt-6 text-red-500 text-center">
              {error}
            </CardContent>
          </Card>
        )}

        {/* Profile Section */}
        {profile && (
          <Card>
            <CardHeader>
              <CardTitle>Profile</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex gap-6 items-center">
                <Avatar className="h-24 w-24">
                  <AvatarImage src={profile.avatar_url} />
                  <AvatarFallback>
                    {profile.login.slice(0, 2).toUpperCase()}
                  </AvatarFallback>
                </Avatar>

                <div>
                  <h2 className="text-xl font-semibold">
                    {profile.login}
                  </h2>
                  <p className="text-muted-foreground">
                    {profile.bio || "No bio available"}
                  </p>
                  <p className="text-sm mt-2">
                    📍 {profile.location || "Location not specified"}
                  </p>
                </div>
              </div>

              <Separator />

              <div className="flex gap-4">
                <Badge variant="secondary">
                  Followers: {profile.followers}
                </Badge>
                <Badge variant="secondary">
                  Following: {profile.following}
                </Badge>
              </div>

              <Button asChild>
                <a href={profile.html_url} target="_blank">
                  View on GitHub
                </a>
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Repositories */}
        {repos.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Repositories</CardTitle>
            </CardHeader>
            <CardContent className="grid md:grid-cols-2 gap-4">
              {repos.map((repo) => (
                <Card key={repo.id}>
                  <CardContent className="pt-4 space-y-2">
                    <a
                      href={repo.html_url}
                      target="_blank"
                      className="font-semibold hover:underline"
                    >
                      {repo.name}
                    </a>
                    <p className="text-sm text-muted-foreground">
                      {repo.description || "No description"}
                    </p>
                    <div className="flex justify-between text-xs">
                      <span>⭐ {repo.stargazers_count}</span>
                      <span>🍴 {repo.forks_count}</span>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}