'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { getAchievements } from '@/app/actions/portfolio';
import BottomNavigation from '@/components/BottomNavigation';

export default function AchievementsPage() {
  const [achievements, setAchievements] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAchievements = async () => {
      try {
        const data = await getAchievements();
        setAchievements(data);
      } catch (error) {
        console.error('Error fetching achievements:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchAchievements();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#050505] text-white flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="inline-block">
            <span className="text-3xl animate-pulse">✨</span>
          </div>
          <p className="text-white/60">Loading achievements...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#050505] text-white">
      {/* Background Grid */}
      <div className="fixed inset-0 opacity-5">
        <div className="absolute inset-0" style={{
          backgroundImage: 'linear-gradient(rgba(255,255,255,.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.1) 1px, transparent 1px)',
          backgroundSize: '50px 50px'
        }} />
      </div>

      <div className="relative z-10">
        {/* Header */}
        <div className="border-b border-white/10 sticky top-0 bg-[#050505]/80 backdrop-blur-sm z-20">
          <div className="max-w-6xl mx-auto px-6 lg:px-16 py-8">
            <Link href="/" className="inline-flex items-center gap-2 text-cyan-400 hover:text-cyan-300 transition-colors mb-4 text-sm">
              <span>←</span>
              <span>Back to Portfolio</span>
            </Link>
            <h1 className="text-4xl md:text-5xl font-bold tracking-tight">Awards & Recognitions</h1>
            <p className="text-white/50 mt-2 text-sm">All achievements and certifications</p>
          </div>
        </div>

        {/* Content */}
        <div className="max-w-6xl mx-auto px-6 lg:px-16 py-16">
          {achievements.length === 0 ? (
            <div className="text-center py-20">
              <p className="text-white/40 text-lg font-mono">No achievements yet. Coming soon!</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {achievements.map((achievement) => (
                <Link
                  key={achievement._id}
                  href={achievement.credentialUrl || '#'}
                  target={achievement.credentialUrl ? '_blank' : '_self'}
                  rel={achievement.credentialUrl ? 'noopener noreferrer' : ''}
                >
                  <div className="group relative border border-white/10 rounded-lg p-6 bg-gradient-to-br from-white/5 to-transparent hover:from-white/10 hover:to-white/5 transition-all duration-300 hover:border-cyan-400/50 overflow-hidden h-full cursor-pointer">
                    {/* Background glow effect */}
                    <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/0 via-transparent to-blue-500/0 group-hover:from-cyan-500/10 group-hover:via-transparent group-hover:to-blue-500/10 transition-all duration-300 pointer-events-none" />

                    <div className="relative space-y-4">
                      {/* Achievement Image or Icon */}
                      {achievement.image ? (
                        <div className="w-full h-40 rounded-lg overflow-hidden border border-white/10 mb-4">
                          <img
                            src={achievement.image}
                            alt={achievement.title}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                        </div>
                      ) : (
                        <div className="w-full h-40 rounded-lg bg-gradient-to-br from-cyan-500/20 to-blue-500/20 border border-cyan-400/20 flex items-center justify-center text-6xl">
                          🏆
                        </div>
                      )}

                      {/* Title */}
                      <h3 className="text-lg font-bold text-white group-hover:text-cyan-300 transition-colors duration-300">
                        {achievement.title}
                      </h3>

                      {/* Category and Date */}
                      <div className="flex items-center justify-between gap-2 text-sm flex-wrap">
                        {achievement.category && (
                          <span className="px-3 py-1 rounded bg-cyan-500/20 text-cyan-300 font-mono text-xs">
                            {achievement.category}
                          </span>
                        )}
                        {achievement.date && (
                          <span className="text-white/50 font-mono text-xs">
                            {new Date(achievement.date).toLocaleDateString('en-US', { 
                              year: 'numeric', 
                              month: 'short',
                              day: 'numeric'
                            })}
                          </span>
                        )}
                      </div>

                      {/* Description */}
                      <p className="text-sm text-white/70 leading-relaxed">
                        {achievement.description}
                      </p>

                      {/* Credential Link */}
                      {achievement.credentialUrl && (
                        <div className="pt-3 flex items-center gap-2 text-cyan-400 group-hover:text-cyan-300 transition-colors duration-300 text-sm font-mono">
                          <span>View Credential</span>
                          <span>→</span>
                        </div>
                      )}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Bottom Navigation */}
        <BottomNavigation />
      </div>
    </div>
  );
}
