import { LuBookOpen, LuUsers, LuAward, LuWifiOff } from 'react-icons/lu';

const stats = [
    {
        icon: LuBookOpen,
        value: '200+',
        label: 'Free Courses',
        color: 'text-primary',
        bg: 'bg-primary/10',
    },
    {
        icon: LuUsers,
        value: '50K+',
        label: 'Active Learners',
        color: 'text-primary',
        bg: 'bg-primary/10',
    },
    {
        icon: LuAward,
        value: '12K+',
        label: 'Certificates Issued',
        color: 'text-primary',
        bg: 'bg-primary/10',
    },
    {
        icon: LuWifiOff,
        value: '1000+',
        label: 'Offline Lessons',
        color: 'text-primary',
        bg: 'bg-primary/10',
    },
];

export function Stats() {
    return (
        <section className="border-b border-gray-100 bg-white py-12">
            <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
                    {stats.map((stat, index) => (
                        <div key={index} className="flex items-center gap-4">
                            <div className={`flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-lg ${stat.bg} ${stat.color}`}>
                                <stat.icon className="h-6 w-6" />
                            </div>
                            <div>
                                <div className="text-2xl font-bold text-secondary">{stat.value}</div>
                                <div className="text-sm text-gray-500">{stat.label}</div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}
