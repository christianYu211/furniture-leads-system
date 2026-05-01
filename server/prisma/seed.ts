import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  // Delete all existing leads
  await prisma.lead.deleteMany({})
  console.log('Deleted existing leads.')

  const leads = [
    {
      nickname: '林女士',
      platform: '小红书',
      intentScore: 92,
      tags: JSON.stringify(['奶油风', '全屋定制', '刚收房']),
      status: 'INTERESTED'
    },
    {
      nickname: '王先生',
      platform: '抖音',
      intentScore: 65,
      tags: JSON.stringify(['中古风', '餐边柜']),
      status: 'NEW'
    },
    {
      nickname: '张小姐',
      platform: '小红书',
      intentScore: 88,
      tags: JSON.stringify(['原木风', '极简', '寻找床垫']),
      status: 'CONTACTED'
    },
    {
      nickname: '李先生',
      platform: '抖音',
      intentScore: 45,
      tags: JSON.stringify(['意式轻奢', '沙发']),
      status: 'NEW'
    },
    {
      nickname: '赵女士',
      platform: '小红书',
      intentScore: 95,
      tags: JSON.stringify(['法式复古', '全屋定制']),
      status: 'INTERESTED'
    },
    {
      nickname: '孙先生',
      platform: '抖音',
      intentScore: 72,
      tags: JSON.stringify(['现代简约', '电视柜']),
      status: 'CONTACTED'
    },
    {
      nickname: '周小姐',
      platform: '小红书',
      intentScore: 82,
      tags: JSON.stringify(['北欧风', '儿童房']),
      status: 'NEW'
    },
    {
      nickname: '吴先生',
      platform: '抖音',
      intentScore: 55,
      tags: JSON.stringify(['工业风', '书柜']),
      status: 'NEW'
    },
    {
      nickname: '郑女士',
      platform: '小红书',
      intentScore: 90,
      tags: JSON.stringify(['极简主义', '玄关柜']),
      status: 'INTERESTED'
    },
    {
      nickname: '冯先生',
      platform: '抖音',
      intentScore: 68,
      tags: JSON.stringify(['美式田园', '餐桌']),
      status: 'NEW'
    }
  ]

  for (const lead of leads) {
    await prisma.lead.create({
      data: lead
    })
  }

  console.log(`Seeded ${leads.length} leads.`)
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
